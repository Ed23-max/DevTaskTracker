using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Agile.Charts;
using DevTracker.Enums;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Agile.Charts;

[Authorize(AgilePermissions.Charts.Default)]
public class ChartAppService : DevTrackerAppService, IChartAppService
{
    private readonly IRepository<Sprint, Guid> _sprintRepository;
    private readonly IRepository<DevTracker.Hierarchy.WorkItem, Guid> _workItemRepository;
    private readonly DevTracker.Hierarchy.ProjectAccessGuard _accessGuard;

    public ChartAppService(
        IRepository<Sprint, Guid> sprintRepository,
        IRepository<DevTracker.Hierarchy.WorkItem, Guid> workItemRepository,
        DevTracker.Hierarchy.ProjectAccessGuard accessGuard)
    {
        _sprintRepository = sprintRepository;
        _workItemRepository = workItemRepository;
        _accessGuard = accessGuard;
    }

    /// <summary>
    /// Planning weight for a work item: the AGREED estimate in minutes when the set uses agreed
    /// estimates, otherwise the item's story points. Keeps burndown/velocity consistent within a scope.
    /// </summary>
    private static decimal ItemWeight(DevTracker.Hierarchy.WorkItem item, bool useAgreed)
    {
        if (useAgreed && item.AgreedEstimateMinutes.HasValue)
        {
            return item.AgreedEstimateMinutes.Value;
        }

        return item.StoryPoints ?? 0m;
    }

    public virtual async Task<List<BurndownPointDto>> GetBurndownAsync(Guid sprintId)
    {
        var sprint = await _sprintRepository.GetAsync(sprintId);
        await _accessGuard.EnsureProjectAsync(sprint.ProjectId);

        var result = new List<BurndownPointDto>();

        // A burndown needs a bounded date range to plot the daily series.
        if (!sprint.StartDate.HasValue || !sprint.EndDate.HasValue)
        {
            return result;
        }

        var start = sprint.StartDate.Value.Date;
        var end = sprint.EndDate.Value.Date;
        if (end < start)
        {
            return result;
        }

        // Fetch the sprint's work items to memory, then compute the daily series in C#.
        var items = await _workItemRepository.GetListAsync(w => w.SprintId == sprintId);

        // Weight planning by the AGREED estimate where available; fall back to story points.
        var useAgreed = items.Any(i => i.AgreedEstimateMinutes.HasValue);

        var totalPoints = items.Sum(i => ItemWeight(i, useAgreed));
        // When weighting by agreed-estimate minutes, sprint.CommittedPoints (in story points) is a
        // different unit, so use the total agreed weight as the committed baseline.
        var committed = useAgreed ? totalPoints : (sprint.CommittedPoints ?? totalPoints);

        // Effective completion day for a done/released item: its due date when set,
        // otherwise the sprint end (it is only known to be done by the sprint's close).
        var completions = items
            .Where(i => i.Status == WorkItemStatus.Done)
            .Select(i => new
            {
                Points = ItemWeight(i, useAgreed),
                CompletedOn = (i.DueDate?.Date ?? end)
            })
            .ToList();

        var totalDays = (end - start).Days;
        for (var offset = 0; offset <= totalDays; offset++)
        {
            var day = start.AddDays(offset);

            var completedByDay = completions
                .Where(c => c.CompletedOn <= day)
                .Sum(c => c.Points);

            var ideal = totalDays == 0
                ? 0m
                : committed * (totalDays - offset) / totalDays;

            result.Add(new BurndownPointDto
            {
                Date = day,
                RemainingPoints = committed - completedByDay,
                IdealPoints = Math.Round(ideal, 2, MidpointRounding.AwayFromZero)
            });
        }

        return result;
    }

    public virtual async Task<List<VelocityPointDto>> GetVelocityAsync(Guid projectId)
    {
        await _accessGuard.EnsureProjectAsync(projectId);
        var sprints = await _sprintRepository.GetListAsync(
            s => s.ProjectId == projectId && s.Status == SprintStatus.Completed);

        var result = new List<VelocityPointDto>();
        if (sprints.Count == 0)
        {
            return result;
        }

        // Pull the project's completed work items once, then aggregate per sprint in memory.
        var completedItems = await _workItemRepository.GetListAsync(
            w => w.ProjectId == projectId
                 && w.SprintId.HasValue
                 && (w.Status == WorkItemStatus.Done));

        // Weight completed work by the AGREED estimate where available; fall back to story points.
        var useAgreed = completedItems.Any(i => i.AgreedEstimateMinutes.HasValue);

        var pointsBySprint = completedItems
            .GroupBy(w => w.SprintId!.Value)
            .ToDictionary(g => g.Key, g => g.Sum(w => ItemWeight(w, useAgreed)));

        foreach (var sprint in sprints.OrderBy(s => s.Order).ThenBy(s => s.StartDate))
        {
            result.Add(new VelocityPointDto
            {
                SprintId = sprint.Id,
                SprintName = sprint.Title,
                CommittedPoints = sprint.CommittedPoints ?? 0m,
                CompletedPoints = pointsBySprint.TryGetValue(sprint.Id, out var points) ? points : 0m
            });
        }

        return result;
    }
}
