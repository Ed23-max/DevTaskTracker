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

    public ChartAppService(
        IRepository<Sprint, Guid> sprintRepository,
        IRepository<DevTracker.Hierarchy.WorkItem, Guid> workItemRepository)
    {
        _sprintRepository = sprintRepository;
        _workItemRepository = workItemRepository;
    }

    public virtual async Task<List<BurndownPointDto>> GetBurndownAsync(Guid sprintId)
    {
        var sprint = await _sprintRepository.GetAsync(sprintId);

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

        var totalPoints = items.Sum(i => i.StoryPoints ?? 0m);
        var committed = sprint.CommittedPoints ?? totalPoints;

        // Effective completion day for a done/released item: its due date when set,
        // otherwise the sprint end (it is only known to be done by the sprint's close).
        var completions = items
            .Where(i => i.Status == WorkItemStatus.Done || i.Status == WorkItemStatus.Released)
            .Select(i => new
            {
                Points = i.StoryPoints ?? 0m,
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
                 && (w.Status == WorkItemStatus.Done || w.Status == WorkItemStatus.Released));

        var pointsBySprint = completedItems
            .GroupBy(w => w.SprintId!.Value)
            .ToDictionary(g => g.Key, g => g.Sum(w => w.StoryPoints ?? 0m));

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
