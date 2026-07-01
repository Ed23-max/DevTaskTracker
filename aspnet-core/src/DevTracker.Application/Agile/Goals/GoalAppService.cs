using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Agile.Goals;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Agile.Goals;

[Authorize(AgilePermissions.Goals.Default)]
public class GoalAppService :
    CrudAppService<
        Goal,
        GoalDto,
        Guid,
        GoalGetListInput,
        CreateUpdateGoalDto>,
    IGoalAppService
{
    public GoalAppService(IRepository<Goal, Guid> repository)
        : base(repository)
    {
        GetPolicyName = AgilePermissions.Goals.Default;
        GetListPolicyName = AgilePermissions.Goals.Default;
        CreatePolicyName = AgilePermissions.Goals.Manage;
        UpdatePolicyName = AgilePermissions.Goals.Manage;
        DeletePolicyName = AgilePermissions.Goals.Manage;
    }

    protected override async Task<IQueryable<Goal>> CreateFilteredQueryAsync(GoalGetListInput input)
    {
        var query = await base.CreateFilteredQueryAsync(input);
        return query
            .WhereIf(input.ProjectId.HasValue, x => x.ProjectId == input.ProjectId!.Value)
            .WhereIf(input.Status.HasValue, x => x.Status == input.Status!.Value);
    }

    protected override Goal MapToEntity(CreateUpdateGoalDto input)
    {
        var goal = new Goal(GuidGenerator.Create(), input.Title, input.ProjectId, input.Status, input.TargetDate)
        {
            Description = input.Description,
            OwnerId = input.OwnerId
        };
        ApplyObjectives(input, goal);
        return goal;
    }

    protected override void MapToEntity(CreateUpdateGoalDto input, Goal goal)
    {
        goal.SetDetails(input.Title, input.Status, input.TargetDate);
        goal.Description = input.Description;
        goal.OwnerId = input.OwnerId;
        goal.ClearObjectives();
        ApplyObjectives(input, goal);
    }

    private void ApplyObjectives(CreateUpdateGoalDto input, Goal goal)
    {
        foreach (var objective in input.Objectives)
        {
            goal.AddObjective(GuidGenerator.Create(), objective.Title, objective.ProgressPercent);
        }
    }
}
