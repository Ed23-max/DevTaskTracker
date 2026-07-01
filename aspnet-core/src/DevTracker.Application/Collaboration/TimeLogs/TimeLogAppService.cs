using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Collaboration.TimeLogs;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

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
    public TimeLogAppService(IRepository<TimeLog, Guid> repository)
        : base(repository)
    {
        GetPolicyName = CollaborationPermissions.TimeLogs.View;
        GetListPolicyName = CollaborationPermissions.TimeLogs.View;
        CreatePolicyName = CollaborationPermissions.TimeLogs.Create;
        UpdatePolicyName = CollaborationPermissions.TimeLogs.Update;
        DeletePolicyName = CollaborationPermissions.TimeLogs.Delete;
    }

    protected override async Task<IQueryable<TimeLog>> CreateFilteredQueryAsync(TimeLogGetListInput input)
    {
        var query = await Repository.GetQueryableAsync();

        return query
            .WhereIf(input.WorkItemId.HasValue, x => x.WorkItemId == input.WorkItemId!.Value)
            .WhereIf(input.UserId.HasValue, x => x.UserId == input.UserId!.Value)
            .WhereIf(input.FromDate.HasValue, x => x.WorkedOn >= input.FromDate!.Value)
            .WhereIf(input.ToDate.HasValue, x => x.WorkedOn <= input.ToDate!.Value);
    }

    protected override Task<TimeLog> MapToEntityAsync(CreateUpdateTimeLogDto createInput)
    {
        var timeLog = new TimeLog(
            GuidGenerator.Create(),
            createInput.WorkItemId,
            createInput.UserId,
            createInput.Minutes,
            createInput.WorkedOn,
            createInput.Notes);

        return Task.FromResult(timeLog);
    }

    protected override Task MapToEntityAsync(CreateUpdateTimeLogDto updateInput, TimeLog entity)
    {
        entity.SetMinutes(updateInput.Minutes);
        entity.SetWorkedOn(updateInput.WorkedOn);
        entity.SetNotes(updateInput.Notes);
        return Task.CompletedTask;
    }
}
