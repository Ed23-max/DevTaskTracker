using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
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

    public ReportAppService(IRepository<WorkItem, Guid> workItemRepository)
    {
        _workItemRepository = workItemRepository;
    }

    /// <summary>Statuses that count as completed work.</summary>
    private static bool IsDone(WorkItemStatus status)
        => status == WorkItemStatus.Done || status == WorkItemStatus.Released;

    private async Task<List<WorkItem>> GetProjectItemsAsync(Guid projectId)
    {
        var query = await _workItemRepository.GetQueryableAsync();
        return await AsyncExecuter.ToListAsync(query.Where(x => x.ProjectId == projectId));
    }

    public async Task<ProjectProgressDto> GetProjectProgressAsync(Guid projectId)
    {
        var items = await GetProjectItemsAsync(projectId);

        var total = items.Count;
        var done = items.Count(x => IsDone(x.Status));

        return new ProjectProgressDto
        {
            ProjectId = projectId,
            TotalCount = total,
            DoneCount = done,
            PercentDone = total == 0 ? 0d : Math.Round((double)done / total * 100d, 2),
            StatusCounts = BuildStatusCounts(items)
        };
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

        var blocked = items.Count(x =>
            x.Status == WorkItemStatus.Review || x.Status == WorkItemStatus.Testing);

        return new BlockedItemsDto
        {
            ProjectId = projectId,
            BlockedCount = blocked
        };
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
