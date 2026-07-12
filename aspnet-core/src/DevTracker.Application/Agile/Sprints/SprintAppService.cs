using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Agile.Sprints;
using DevTracker.Hierarchy;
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
    private readonly ProjectAccessGuard _accessGuard;

    public SprintAppService(IRepository<Sprint, Guid> repository, ProjectAccessGuard accessGuard)
        : base(repository)
    {
        _accessGuard = accessGuard;
        GetPolicyName = AgilePermissions.Sprints.Default;
        GetListPolicyName = AgilePermissions.Sprints.Default;
        CreatePolicyName = AgilePermissions.Sprints.Create;
        UpdatePolicyName = AgilePermissions.Sprints.Update;
        DeletePolicyName = AgilePermissions.Sprints.Delete;
    }

    protected override async Task<Sprint> GetEntityByIdAsync(Guid id)
    {
        var entity = await base.GetEntityByIdAsync(id);
        await _accessGuard.EnsureProjectAsync(entity.ProjectId);
        return entity;
    }

    public override async Task<SprintDto> CreateAsync(CreateUpdateSprintDto input)
    {
        await _accessGuard.EnsureProjectAsync(input.ProjectId);
        return await base.CreateAsync(input);
    }

    public override async Task<SprintDto> UpdateAsync(Guid id, CreateUpdateSprintDto input)
    {
        await _accessGuard.EnsureProjectAsync(input.ProjectId);
        return await base.UpdateAsync(id, input);
    }

    protected override async Task DeleteByIdAsync(Guid id)
    {
        var entity = await Repository.GetAsync(id);
        await _accessGuard.EnsureProjectAsync(entity.ProjectId);
        await base.DeleteByIdAsync(id);
    }

    [Authorize(AgilePermissions.Sprints.Start)]
    public virtual async Task<SprintDto> StartAsync(Guid id)
    {
        var sprint = await Repository.GetAsync(id);
        await _accessGuard.EnsureProjectAsync(sprint.ProjectId);
        sprint.Start();
        await Repository.UpdateAsync(sprint, autoSave: true);
        return await MapToGetOutputDtoAsync(sprint);
    }

    [Authorize(AgilePermissions.Sprints.Complete)]
    public virtual async Task<SprintDto> CompleteAsync(Guid id)
    {
        var sprint = await Repository.GetAsync(id);
        await _accessGuard.EnsureProjectAsync(sprint.ProjectId);
        sprint.Complete();
        await Repository.UpdateAsync(sprint, autoSave: true);
        return await MapToGetOutputDtoAsync(sprint);
    }

    protected override async Task<IQueryable<Sprint>> CreateFilteredQueryAsync(SprintGetListInput input)
    {
        var query = await base.CreateFilteredQueryAsync(input);

        // Scope the list to the caller's projects (null == ViewAll → no restriction). Without this
        // a caller could enumerate another project's sprints via ?ProjectId=<foreign>.
        var allowed = await _accessGuard.AllowedProjectIdsOrAllAsync();
        if (allowed != null)
        {
            var allowedIds = allowed.ToList();
            query = query.Where(x => allowedIds.Contains(x.ProjectId));
        }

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
