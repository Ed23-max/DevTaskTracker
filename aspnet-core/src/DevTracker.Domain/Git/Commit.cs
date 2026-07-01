using System;
using DevTracker.Common;
using Volo.Abp;

namespace DevTracker.Git;

/// <summary>
/// A single git commit captured from a repository push webhook. The system is
/// record-only: it logs the event (author, timestamp, message, repo, branch, SHA)
/// and, where the commit message references a work-item key (e.g. "DEV-123") or the
/// item's external code, links it to that <see cref="WorkItemId"/> (and its
/// <see cref="ProjectId"/>). It never gates or blocks commits.
/// </summary>
public class Commit : DevTrackerAggregateRoot
{
    /// <summary>Full commit SHA (unique).</summary>
    public virtual string Sha { get; protected set; } = string.Empty;

    /// <summary>Commit message (first line + body as received).</summary>
    public virtual string Message { get; protected set; } = string.Empty;

    /// <summary>Author display name from the push payload.</summary>
    public virtual string AuthorName { get; protected set; } = string.Empty;

    /// <summary>Author email from the push payload (used for the per-developer feed).</summary>
    public virtual string? AuthorEmail { get; protected set; }

    /// <summary>Repository identifier (e.g. "org/repo").</summary>
    public virtual string? Repository { get; protected set; }

    /// <summary>Branch the push targeted (e.g. "main").</summary>
    public virtual string? Branch { get; protected set; }

    /// <summary>When the commit was authored/committed.</summary>
    public virtual DateTime CommittedAt { get; protected set; }

    /// <summary>Linked work item, resolved from the commit message. Null when unmatched.</summary>
    public virtual Guid? WorkItemId { get; protected set; }

    /// <summary>Linked project, resolved from the referenced key. Null when unmatched.</summary>
    public virtual Guid? ProjectId { get; protected set; }

    protected Commit()
    {
    }

    public Commit(
        Guid id,
        string sha,
        string message,
        string authorName,
        DateTime committedAt,
        string? authorEmail = null,
        string? repository = null,
        string? branch = null,
        Guid? workItemId = null,
        Guid? projectId = null)
        : base(id)
    {
        Sha = Check.NotNullOrWhiteSpace(sha, nameof(sha), DevTrackerFieldLengths.NameMax);
        Message = (message ?? string.Empty).Length > DevTrackerFieldLengths.DescriptionMax
            ? message!.Substring(0, DevTrackerFieldLengths.DescriptionMax)
            : message ?? string.Empty;
        AuthorName = (authorName ?? string.Empty).Length > DevTrackerFieldLengths.NameMax
            ? authorName!.Substring(0, DevTrackerFieldLengths.NameMax)
            : authorName ?? string.Empty;
        AuthorEmail = authorEmail;
        Repository = repository;
        Branch = branch;
        CommittedAt = committedAt;
        WorkItemId = workItemId;
        ProjectId = projectId;
        Title = AuthorName; // Base aggregate requires a title; the author is the natural label.
    }

    /// <summary>Links this commit to a resolved work item / project after parsing.</summary>
    public void LinkTo(Guid? workItemId, Guid? projectId)
    {
        WorkItemId = workItemId;
        ProjectId = projectId;
    }
}
