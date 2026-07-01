using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Agile.Sprints;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Agile.Sprints;

[Authorize(AgilePermissions.Sprints.Default)]
public class SprintAppService :
    CrudAppService<
        Sprint,
        SprintDto,
        Guid,
        SprintGetListInput,
        CreateUpdateSprintDto>,
    ISprintAppService
{
    public SprintAppService(IRepository<Sprint, Guid> repository)
        : base(repository)
    {
        GetPolicyName = AgilePermissions.Sprints.Default;
        GetListPolicyName = AgilePermissions.Sprints.Default;
        CreatePolicyName = AgilePermissions.Sprints.Create;
        UpdatePolicyName = AgilePermissions.Sprints.Update;
        DeletePolicyName = AgilePermissions.Sprints.Delete;
    }

    [Authorize(AgilePermissions.Sprints.Start)]
    public virtual async Task<SprintDto> StartAsync(Guid id)
    {
        var sprint = await Repository.GetAsync(id);
        sprint.Start();
        await Repository.UpdateAsync(sprint, autoSave: true);
        return await MapToGetOutputDtoAsync(sprint);
    }

    [Authorize(AgilePermissions.Sprints.Complete)]
    public virtual async Task<SprintDto> CompleteAsync(Guid id)
    {
        var sprint = await Repository.GetAsync(id);
        sprint.Complete();
        await Repository.UpdateAsync(sprint, autoSave: true);
        return await MapToGetOutputDtoAsync(sprint);
    }

    protected override async Task<IQueryable<Sprint>> CreateFilteredQueryAsync(SprintGetListInput input)
    {
        var query = await base.CreateFilteredQueryAsync(input);
        return query
            .WhereIf(input.ProjectId.HasValue, x => x.ProjectId == input.ProjectId!.Value)
            .WhereIf(input.Status.HasValue, x => x.Status == input.Status!.Value);
    }

    protected override Sprint MapToEntity(CreateUpdateSprintDto input)
    {
        var sprint = new Sprint(
            GuidGenerator.Create(),
            input.ProjectId,
            input.Title,
            input.Order,
            input.StartDate,
            input.EndDate,
            input.Goal,
            input.CommittedPoints)
        {
            Description = input.Description,
            OwnerId = input.OwnerId
        };
        return sprint;
    }

    protected override void MapToEntity(CreateUpdateSprintDto input, Sprint sprint)
    {
        sprint.SetDetails(input.Title, input.Order, input.StartDate, input.EndDate, input.Goal, input.CommittedPoints);
        sprint.Description = input.Description;
        sprint.OwnerId = input.OwnerId;
    }
}
