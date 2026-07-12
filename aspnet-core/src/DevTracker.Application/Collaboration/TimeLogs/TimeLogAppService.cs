using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Collaboration.TimeLogs;
using DevTracker.Hierarchy;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Users;

namespace DevTracker.Collaboration.TimeLogs;

[Authorize(CollaborationPermissions.TimeLogs.Default)]
public class TimeLogAppService :
    CrudAppService<
        TimeLog,
        TimeLogDto,
        Guid,
        TimeLogGetListInput,
        CreateUpdateTimeLogDto>,
    ITimeLogAppService
{
    private readonly ProjectAccessGuard _accessGuard;

    public TimeLogAppService(IRepository<TimeLog, Guid> repository, ProjectAccessGuard accessGuard)
        : base(repository)
    {
        _accessGuard = accessGuard;
        GetPolicyName = CollaborationPermissions.TimeLogs.View;
        GetListPolicyName = CollaborationPermissions.TimeLogs.View;
        CreatePolicyName = CollaborationPermissions.TimeLogs.Create;
        UpdatePolicyName = CollaborationPermissions.TimeLogs.Update;
        DeletePolicyName = CollaborationPermissions.TimeLogs.Delete;
    }

    protected override async Task<TimeLog> GetEntityByIdAsync(Guid id)
    {
        var entity = await base.GetEntityByIdAsync(id);
        await _accessGuard.EnsureEntityAsync("WorkItem", entity.WorkItemId);
        return entity;
    }

    protected override async Task DeleteByIdAsync(Guid id)
    {
        var entity = await Repository.GetAsync(id);
        await _accessGuard.EnsureEntityAsync("WorkItem", entity.WorkItemId);
        await base.DeleteByIdAsync(id);
    }

    protected override async Task<IQueryable<TimeLog>> CreateFilteredQueryAsync(TimeLogGetListInput input)
    {
        var query = await Repository.GetQueryableAsync();

        // A non-ViewAll caller may only read time logs for a work item in a project they belong to.
        // Without a work-item scope, restrict to the caller's own logs so foreign logs never leak.
        var allowed = await _accessGuard.AllowedProjectIdsOrAllAsync();
        if (allowed != null)
        {
            if (input.WorkItemId.HasValue)
            {
                await _accessGuard.EnsureEntityAsync("WorkItem", input.WorkItemId.Value);
            }
            else
            {
                var currentUserId = CurrentUser.GetId();
                query = query.Where(x => x.UserId == currentUserId);
            }
        }

        return query
            .WhereIf(input.WorkItemId.HasValue, x => x.WorkItemId == input.WorkItemId!.Value)
            .WhereIf(input.UserId.HasValue, x => x.UserId == input.UserId!.Value)
            .WhereIf(input.FromDate.HasValue, x => x.WorkedOn >= input.FromDate!.Value)
            .WhereIf(input.ToDate.HasValue, x => x.WorkedOn <= input.ToDate!.Value);
    }

    protected override async Task<TimeLog> MapToEntityAsync(CreateUpdateTimeLogDto createInput)
    {
        await _accessGuard.EnsureEntityAsync("WorkItem", createInput.WorkItemId);
        var timeLog = new TimeLog(
            GuidGenerator.Create(),
            createInput.WorkItemId,
            createInput.UserId,
            createInput.Minutes,
            createInput.WorkedOn,
            createInput.Notes);

        return timeLog;
    }

    protected override Task MapToEntityAsync(CreateUpdateTimeLogDto updateInput, TimeLog entity)
    {
        entity.SetMinutes(updateInput.Minutes);
        entity.SetWorkedOn(updateInput.WorkedOn);
        entity.SetNotes(updateInput.Notes);
        return Task.CompletedTask;
    }
}
