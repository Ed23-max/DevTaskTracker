using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Collaboration;
using DevTracker.Engagement.Dashboards;
using DevTracker.Engagement.Reports;
using DevTracker.Enums;
using DevTracker.Hierarchy;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Engagement.Dashboards;

/// <summary>
/// Composed dashboard read model over a project's Hierarchy work items. Materializes the
/// project's work items once and derives the progress, workload, overdue and blocked figures.
/// </summary>
[Authorize(EngagementPermissions.Dashboards.Default)]
public class DashboardAppService : DevTrackerAppService, IDashboardAppService
{
    private readonly IRepository<WorkItem, Guid> _workItemRepository;
    private readonly IRepository<WorkItemLink, Guid> _workItemLinkRepository;
    private readonly ProgressRollupService _progressRollupService;
    private readonly ProjectAccessGuard _accessGuard;

    public DashboardAppService(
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

    private static bool IsDone(WorkItemStatus status)
        => status == WorkItemStatus.Done;

    public async Task<ProjectDashboardDto> GetProjectDashboardAsync(Guid projectId)
    {
        await _accessGuard.EnsureProjectAsync(projectId);
        var query = await _workItemRepository.GetQueryableAsync();
        var items = await AsyncExecuter.ToListAsync(query.Where(x => x.ProjectId == projectId));
        var now = Clock.Now;

        var total = items.Count;
        var done = items.Count(x => IsDone(x.Status));
        var blocked = await CountBlockedAsync(items);

        // Two-sided (developed vs verified) roll-up, computed server-side over the item hierarchy.
        var rollup = await _progressRollupService.GetProjectRollupAsync(projectId);

        var statusCounts = Enum.GetValues<WorkItemStatus>()
            .Select(status => new StatusCountDto
            {
                Status = status,
                Count = items.Count(x => x.Status == status)
            })
            .ToList();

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

        return new ProjectDashboardDto
        {
            ProjectId = projectId,
            TotalCount = total,
            DoneCount = done,
            PercentDone = total == 0 ? 0d : Math.Round((double)done / total * 100d, 2),
            PercentDeveloped = rollup.Overall.PercentDeveloped,
            PercentVerified = rollup.Overall.PercentVerified,
            WeightedPercentDeveloped = rollup.Overall.WeightedPercentDeveloped,
            WeightedPercentVerified = rollup.Overall.WeightedPercentVerified,
            DevelopedCount = rollup.Overall.DevelopedCount,
            VerifiedCount = rollup.Overall.VerifiedCount,
            OverdueCount = items.Count(x =>
                x.DueDate.HasValue && x.DueDate.Value < now && !IsDone(x.Status)),
            BlockedCount = blocked,
            StatusCounts = statusCounts,
            Workload = workload
        };
    }

    /// <summary>
    /// Counts the distinct, still-open work items that are actually blocked: an item is blocked
    /// when a <see cref="WorkItemLink"/> marks it as <see cref="WorkItemLinkType.BlockedBy"/>
    /// (as source) or <see cref="WorkItemLinkType.Blocks"/> (as target). Done/Released excluded.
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
}
