using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Collaboration;
using DevTracker.Engagement.Reports;
using DevTracker.Enums;
using DevTracker.Hierarchy;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Engagement.Reports;

/// <summary>
/// Read-model reporting over a project's Hierarchy work items. Each method materializes the
/// project's work items with a single query and computes its aggregates in memory.
/// </summary>
[Authorize(EngagementPermissions.Reports.Default)]
public class ReportAppService : DevTrackerAppService, IReportAppService
{
    private readonly IRepository<WorkItem, Guid> _workItemRepository;
    private readonly IRepository<WorkItemLink, Guid> _workItemLinkRepository;
    private readonly ProgressRollupService _progressRollupService;
    private readonly ProjectAccessGuard _accessGuard;

    public ReportAppService(
        IRepository<WorkItem, Guid> workItemRepository,
        IRepository<WorkItemLink, Guid> workItemLinkRepository,
        ProgressRollupService progressRollupService,
        ProjectAccessGuard accessGuard)
    {
        _workItemRepository = workItemRepository;
        _workItemLinkRepository = workItemLinkRepository;
        _progressRollupService = progressRollupService;
        _accessGuard = accessGuard;
    }

    /// <summary>Statuses that count as completed work.</summary>
    private static bool IsDone(WorkItemStatus status)
        => status == WorkItemStatus.Done;

    private async Task<List<WorkItem>> GetProjectItemsAsync(Guid projectId)
    {
        // Single choke point for the five item-based report methods: enforce membership here.
        await _accessGuard.EnsureProjectAsync(projectId);
        var query = await _workItemRepository.GetQueryableAsync();
        return await AsyncExecuter.ToListAsync(query.Where(x => x.ProjectId == projectId));
    }

    public async Task<ProjectProgressDto> GetProjectProgressAsync(Guid projectId)
    {
        var items = await GetProjectItemsAsync(projectId);

        var total = items.Count;
        var done = items.Count(x => IsDone(x.Status));

        // The two-sided (developed vs verified) roll-up is computed server-side by the roll-up service.
        var rollup = await _progressRollupService.GetProjectRollupAsync(projectId);

        return new ProjectProgressDto
        {
            ProjectId = projectId,
            TotalCount = total,
            DoneCount = done,
            PercentDone = total == 0 ? 0d : Math.Round((double)done / total * 100d, 2),
            PercentDeveloped = rollup.Overall.PercentDeveloped,
            PercentVerified = rollup.Overall.PercentVerified,
            WeightedPercentDeveloped = rollup.Overall.WeightedPercentDeveloped,
            WeightedPercentVerified = rollup.Overall.WeightedPercentVerified,
            StatusCounts = BuildStatusCounts(items)
        };
    }

    /// <inheritdoc />
    public async Task<Hierarchy.ProjectProgressRollupDto> GetProjectProgressRollupAsync(Guid projectId)
    {
        await _accessGuard.EnsureProjectAsync(projectId);
        return await _progressRollupService.GetProjectRollupAsync(projectId);
    }

    public async Task<WorkloadDto> GetWorkloadAsync(Guid projectId)
    {
        var items = await GetProjectItemsAsync(projectId);

        var workload = items
            .Where(x => !IsDone(x.Status))
            .GroupBy(x => x.AssigneeId)
            .Select(g => new WorkloadItemDto
            {
                AssigneeId = g.Key,
                OpenCount = g.Count(),
                OpenStoryPoints = g.Sum(x => x.StoryPoints ?? 0m)
            })
            .OrderByDescending(x => x.OpenStoryPoints)
            .ThenByDescending(x => x.OpenCount)
            .ToList();

        return new WorkloadDto
        {
            ProjectId = projectId,
            Items = workload
        };
    }

    public async Task<List<OverdueItemDto>> GetOverdueAsync(Guid projectId)
    {
        var items = await GetProjectItemsAsync(projectId);
        var now = Clock.Now;

        return items
            .Where(x => x.DueDate.HasValue && x.DueDate.Value < now && !IsDone(x.Status))
            .OrderBy(x => x.DueDate!.Value)
            .Select(x => new OverdueItemDto
            {
                WorkItemId = x.Id,
                ProjectId = x.ProjectId,
                AssigneeId = x.AssigneeId,
                Status = x.Status,
                Priority = x.Priority,
                DueDate = x.DueDate!.Value,
                DaysOverdue = Math.Max(0, (int)(now.Date - x.DueDate!.Value.Date).TotalDays)
            })
            .ToList();
    }

    public async Task<BlockedItemsDto> GetBlockedAsync(Guid projectId)
    {
        var items = await GetProjectItemsAsync(projectId);

        var blocked = await CountBlockedAsync(items);

        return new BlockedItemsDto
        {
            ProjectId = projectId,
            BlockedCount = blocked
        };
    }

    /// <summary>
    /// Counts the distinct, still-open work items of the project that are actually blocked: an
    /// item is blocked when there exists a <see cref="WorkItemLink"/> marking it as
    /// <see cref="WorkItemLinkType.BlockedBy"/> (as the source) or <see cref="WorkItemLinkType.Blocks"/>
    /// (as the target). Done/Released items are excluded.
    /// </summary>
    private async Task<int> CountBlockedAsync(List<WorkItem> projectItems)
    {
        var openItemIds = projectItems
            .Where(x => !IsDone(x.Status))
            .Select(x => x.Id)
            .ToHashSet();

        if (openItemIds.Count == 0)
        {
            return 0;
        }

        var linkQuery = await _workItemLinkRepository.GetQueryableAsync();
        var links = await AsyncExecuter.ToListAsync(
            linkQuery.Where(l =>
                (l.Type == WorkItemLinkType.BlockedBy && openItemIds.Contains(l.SourceWorkItemId)) ||
                (l.Type == WorkItemLinkType.Blocks && openItemIds.Contains(l.TargetWorkItemId))));

        var blockedItemIds = new HashSet<Guid>();
        foreach (var link in links)
        {
            if (link.Type == WorkItemLinkType.BlockedBy && openItemIds.Contains(link.SourceWorkItemId))
            {
                blockedItemIds.Add(link.SourceWorkItemId);
            }
            else if (link.Type == WorkItemLinkType.Blocks && openItemIds.Contains(link.TargetWorkItemId))
            {
                blockedItemIds.Add(link.TargetWorkItemId);
            }
        }

        return blockedItemIds.Count;
    }

    public async Task<StatusBreakdownDto> GetStatusBreakdownAsync(Guid projectId)
    {
        var items = await GetProjectItemsAsync(projectId);

        return new StatusBreakdownDto
        {
            ProjectId = projectId,
            TotalCount = items.Count,
            StatusCounts = BuildStatusCounts(items)
        };
    }

    private static List<StatusCountDto> BuildStatusCounts(List<WorkItem> items)
    {
        var counts = items
            .GroupBy(x => x.Status)
            .ToDictionary(g => g.Key, g => g.Count());

        return Enum.GetValues<WorkItemStatus>()
            .Select(status => new StatusCountDto
            {
                Status = status,
                Count = counts.TryGetValue(status, out var c) ? c : 0
            })
            .ToList();
    }
}
