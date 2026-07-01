using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using DevTracker.Localization;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Git;

/// <summary>
/// Read side of the git integration: lists captured commits filtered by work item,
/// project or author, and produces a per-developer activity feed. Writes happen only
/// through the anonymous, signature-verified webhook controller, never here.
/// </summary>
[Authorize(GitPermissions.Commits.Default)]
public class CommitAppService : ApplicationService, IGitAppService
{
    private readonly IRepository<Commit, Guid> _commitRepository;

    public CommitAppService(IRepository<Commit, Guid> commitRepository)
    {
        _commitRepository = commitRepository;
        LocalizationResource = typeof(DevTrackerResource);
    }

    public virtual async Task<PagedResultDto<CommitDto>> GetListAsync(GetCommitListInput input)
    {
        var query = await _commitRepository.GetQueryableAsync();

        query = query
            .WhereIf(input.WorkItemId.HasValue, x => x.WorkItemId == input.WorkItemId!.Value)
            .WhereIf(input.ProjectId.HasValue, x => x.ProjectId == input.ProjectId!.Value)
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.AuthorEmail),
                x => x.AuthorEmail == input.AuthorEmail);

        return await PageAsync(query, input, input.Sorting);
    }

    public virtual async Task<PagedResultDto<CommitDto>> GetDeveloperFeedAsync(GetDeveloperFeedInput input)
    {
        var query = await _commitRepository.GetQueryableAsync();

        query = query
            .WhereIf(
                !string.IsNullOrWhiteSpace(input.AuthorEmail),
                x => x.AuthorEmail == input.AuthorEmail)
            .WhereIf(input.ProjectId.HasValue, x => x.ProjectId == input.ProjectId!.Value);

        return await PageAsync(query, input, input.Sorting);
    }

    private async Task<PagedResultDto<CommitDto>> PageAsync(
        IQueryable<Commit> query,
        PagedAndSortedResultRequestDto input,
        string? sorting)
    {
        var totalCount = await AsyncExecuter.CountAsync(query);

        var sorted = query.OrderBy(
            string.IsNullOrWhiteSpace(sorting) ? "CommittedAt DESC" : sorting!);

        var items = await AsyncExecuter.ToListAsync(
            sorted.PageBy(input.SkipCount, input.MaxResultCount));

        return new PagedResultDto<CommitDto>(
            totalCount,
            ObjectMapper.Map<List<Commit>, List<CommitDto>>(items));
    }
}
