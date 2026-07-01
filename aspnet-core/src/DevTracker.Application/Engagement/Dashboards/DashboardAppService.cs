using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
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

    public DashboardAppService(IRepository<WorkItem, Guid> workItemRepository)
    {
        _workItemRepository = workItemRepository;
    }

    private static bool IsDone(WorkItemStatus status)
        => status == WorkItemStatus.Done || status == WorkItemStatus.Released;

    public async Task<ProjectDashboardDto> GetProjectDashboardAsync(Guid projectId)
    {
        var query = await _workItemRepository.GetQueryableAsync();
        var items = await AsyncExecuter.ToListAsync(query.Where(x => x.ProjectId == projectId));
        var now = Clock.Now;

        var total = items.Count;
        var done = items.Count(x => IsDone(x.Status));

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
            OverdueCount = items.Count(x =>
                x.DueDate.HasValue && x.DueDate.Value < now && !IsDone(x.Status)),
            BlockedCount = items.Count(x =>
                x.Status == WorkItemStatus.Review || x.Status == WorkItemStatus.Testing),
            StatusCounts = statusCounts,
            Workload = workload
        };
    }
}
