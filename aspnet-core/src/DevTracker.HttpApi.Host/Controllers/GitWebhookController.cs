using System;
using System.Collections.Generic;
using System.IO;
using System.Linq;
using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using DevTracker.Git;
using DevTracker.Hierarchy;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Hosting;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.Hosting;
using Microsoft.Extensions.Logging;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Guids;
using Volo.Abp.Timing;
using Volo.Abp.Uow;

namespace DevTracker.Controllers;

/// <summary>
/// Anonymous, signature-verified webhook endpoint that ingests GitHub / GitLab push
/// events. For each commit it parses a work-item key (e.g. "DEV-123") from the message,
/// matching a project <c>Key</c> prefix and the work item's <c>ExternalCode</c> (or a raw
/// GUID), persists a <see cref="Commit"/> record, and calls <c>RecordPush</c> on any
/// linked work item. The endpoint is record-only and deliberately resilient: a malformed
/// commit never fails the whole batch.
/// </summary>
[AllowAnonymous]
[ApiController]
[Route("api/git/webhook")]
public class GitWebhookController : ControllerBase
{
    private static readonly Regex WorkItemKeyRegex =
        new(@"(?<key>[A-Za-z][A-Za-z0-9]{0,14})-(?<num>\d+)", RegexOptions.Compiled);

    private readonly IRepository<Commit, Guid> _commitRepository;
    private readonly IRepository<WorkItem, Guid> _workItemRepository;
    private readonly IRepository<Project, Guid> _projectRepository;
    private readonly IConfiguration _configuration;
    private readonly IWebHostEnvironment _environment;
    private readonly IGuidGenerator _guidGenerator;
    private readonly IClock _clock;
    private readonly ILogger<GitWebhookController> _logger;

    public GitWebhookController(
        IRepository<Commit, Guid> commitRepository,
        IRepository<WorkItem, Guid> workItemRepository,
        IRepository<Project, Guid> projectRepository,
        IConfiguration configuration,
        IWebHostEnvironment environment,
        IGuidGenerator guidGenerator,
        IClock clock,
        ILogger<GitWebhookController> logger)
    {
        _commitRepository = commitRepository;
        _workItemRepository = workItemRepository;
        _projectRepository = projectRepository;
        _configuration = configuration;
        _environment = environment;
        _guidGenerator = guidGenerator;
        _clock = clock;
        _logger = logger;
    }

    [HttpPost]
    [UnitOfWork]
    public async Task<IActionResult> ReceiveAsync()
    {
        string body;
        using (var reader = new StreamReader(Request.Body, Encoding.UTF8))
        {
            body = await reader.ReadToEndAsync();
        }

        if (!IsAuthentic(body))
        {
            _logger.LogWarning("Rejected git webhook: signature verification failed.");
            return Unauthorized();
        }

        int stored = 0;
        int linked = 0;

        try
        {
            using var doc = JsonDocument.Parse(body);
            var root = doc.RootElement;

            var branch = ExtractBranch(root);
            var repository = ExtractRepository(root);

            if (root.TryGetProperty("commits", out var commits) &&
                commits.ValueKind == JsonValueKind.Array)
            {
                foreach (var commit in commits.EnumerateArray())
                {
                    var (didStore, didLink) = await IngestCommitAsync(commit, repository, branch);
                    if (didStore) stored++;
                    if (didLink) linked++;
                }
            }
        }
        catch (JsonException ex)
        {
            _logger.LogWarning(ex, "Git webhook payload was not valid JSON; ignoring.");
            return BadRequest(new { error = "Invalid JSON payload." });
        }

        return Ok(new { received = true, stored, linked });
    }

    // --- Ingestion ------------------------------------------------------------

    private async Task<(bool stored, bool linked)> IngestCommitAsync(
        JsonElement commit,
        string? repository,
        string? branch)
    {
        try
        {
            var sha = GetString(commit, "id") ?? GetString(commit, "sha");
            if (string.IsNullOrWhiteSpace(sha))
            {
                return (false, false);
            }

            // Idempotency: the Sha column is unique — never double-record a push.
            var existing = await _commitRepository.FirstOrDefaultAsync(x => x.Sha == sha);
            if (existing != null)
            {
                return (false, false);
            }

            var message = GetString(commit, "message") ?? string.Empty;
            var committedAt = GetDateTime(commit, "timestamp") ?? _clock.Now;

            string authorName = "Unknown";
            string? authorEmail = null;
            if (commit.TryGetProperty("author", out var author) &&
                author.ValueKind == JsonValueKind.Object)
            {
                authorName = GetString(author, "name") ?? authorName;
                authorEmail = GetString(author, "email");
            }

            var (workItemId, projectId) = await ResolveLinkAsync(message);

            var record = new Commit(
                _guidGenerator.Create(),
                sha!,
                message,
                authorName,
                committedAt,
                authorEmail,
                repository,
                branch,
                workItemId,
                projectId);

            await _commitRepository.InsertAsync(record, autoSave: true);

            if (workItemId.HasValue)
            {
                var workItem = await _workItemRepository.FindAsync(workItemId.Value);
                if (workItem != null)
                {
                    workItem.RecordPush(committedAt);
                    await _workItemRepository.UpdateAsync(workItem, autoSave: true);
                }
            }

            return (true, workItemId.HasValue);
        }
        catch (Exception ex)
        {
            _logger.LogWarning(ex, "Failed to ingest a git commit from the webhook payload.");
            return (false, false);
        }
    }

    /// <summary>
    /// Resolves the commit message to a (workItemId, projectId) link. Matches
    /// "KEY-123" tokens against project keys and work-item external codes, then falls
    /// back to any raw GUID that names a work item.
    /// </summary>
    private async Task<(Guid? workItemId, Guid? projectId)> ResolveLinkAsync(string message)
    {
        if (string.IsNullOrWhiteSpace(message))
        {
            return (null, null);
        }

        Guid? resolvedProjectId = null;

        foreach (Match match in WorkItemKeyRegex.Matches(message))
        {
            var token = match.Value; // e.g. "DEV-123"
            var prefix = match.Groups["key"].Value.ToUpperInvariant();

            var project = await _projectRepository.FirstOrDefaultAsync(p => p.Key == prefix);
            if (project != null)
            {
                resolvedProjectId ??= project.Id;
            }

            var upperToken = token.ToUpperInvariant();
            var workItem = await _workItemRepository.FirstOrDefaultAsync(
                w => w.ExternalCode != null && w.ExternalCode.ToUpper() == upperToken);

            if (workItem != null)
            {
                return (workItem.Id, project?.Id ?? workItem.ProjectId);
            }
        }

        // Fallback: a raw work-item GUID embedded in the message.
        foreach (Match match in Regex.Matches(
                     message, @"[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}"))
        {
            if (Guid.TryParse(match.Value, out var id))
            {
                var workItem = await _workItemRepository.FindAsync(id);
                if (workItem != null)
                {
                    return (workItem.Id, workItem.ProjectId);
                }
            }
        }

        return (null, resolvedProjectId);
    }

    // --- Signature verification ----------------------------------------------

    private bool IsAuthentic(string body)
    {
        var secret = _configuration["Git:WebhookSecret"];

        if (string.IsNullOrWhiteSpace(secret))
        {
            if (_environment.IsDevelopment())
            {
                _logger.LogWarning(
                    "Git:WebhookSecret is not configured — accepting the webhook UNVERIFIED because the host is in Development. Set Git:WebhookSecret before production.");
                return true;
            }

            _logger.LogWarning("Git:WebhookSecret is not configured — rejecting webhook outside Development.");
            return false;
        }

        // GitHub / GitLab-HMAC style: X-Hub-Signature-256: sha256=<hex>
        var signatureHeader = Request.Headers["X-Hub-Signature-256"].ToString();
        if (!string.IsNullOrWhiteSpace(signatureHeader))
        {
            var expected = "sha256=" + ComputeHmacSha256Hex(secret!, body);
            return FixedTimeEquals(signatureHeader, expected);
        }

        // GitLab classic: X-Gitlab-Token: <secret>
        var gitlabToken = Request.Headers["X-Gitlab-Token"].ToString();
        if (!string.IsNullOrWhiteSpace(gitlabToken))
        {
            return FixedTimeEquals(gitlabToken, secret!);
        }

        return false;
    }

    private static string ComputeHmacSha256Hex(string secret, string body)
    {
        using var hmac = new HMACSHA256(Encoding.UTF8.GetBytes(secret));
        var hash = hmac.ComputeHash(Encoding.UTF8.GetBytes(body));
        var sb = new StringBuilder(hash.Length * 2);
        foreach (var b in hash)
        {
            sb.Append(b.ToString("x2"));
        }
        return sb.ToString();
    }

    private static bool FixedTimeEquals(string a, string b)
    {
        var ba = Encoding.UTF8.GetBytes(a);
        var bb = Encoding.UTF8.GetBytes(b);
        return ba.Length == bb.Length && CryptographicOperations.FixedTimeEquals(ba, bb);
    }

    // --- Payload helpers ------------------------------------------------------

    private static string? ExtractBranch(JsonElement root)
    {
        var reference = GetString(root, "ref");
        if (string.IsNullOrWhiteSpace(reference))
        {
            return null;
        }

        const string prefix = "refs/heads/";
        return reference!.StartsWith(prefix, StringComparison.Ordinal)
            ? reference.Substring(prefix.Length)
            : reference;
    }

    private static string? ExtractRepository(JsonElement root)
    {
        if (root.TryGetProperty("repository", out var repo) && repo.ValueKind == JsonValueKind.Object)
        {
            return GetString(repo, "full_name")
                   ?? GetString(repo, "path_with_namespace")
                   ?? GetString(repo, "name");
        }

        if (root.TryGetProperty("project", out var project) && project.ValueKind == JsonValueKind.Object)
        {
            return GetString(project, "path_with_namespace") ?? GetString(project, "name");
        }

        return null;
    }

    private static string? GetString(JsonElement element, string property)
    {
        return element.TryGetProperty(property, out var value) && value.ValueKind == JsonValueKind.String
            ? value.GetString()
            : null;
    }

    private static DateTime? GetDateTime(JsonElement element, string property)
    {
        if (element.TryGetProperty(property, out var value) &&
            value.ValueKind == JsonValueKind.String &&
            DateTimeOffset.TryParse(value.GetString(), out var parsed))
        {
            return parsed.UtcDateTime;
        }

        return null;
    }
}
