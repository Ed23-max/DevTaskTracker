using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using DevTracker.Collaboration.Activities;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Timing;

namespace DevTracker.Collaboration.Activities;

/// <summary>
/// Append-only activity feed service. Supports recording and querying entries;
/// there is deliberately no update or delete operation.
/// </summary>
[Authorize(CollaborationPermissions.Activity.Default)]
public class ActivityLogAppService : DevTrackerAppService, IActivityLogAppService
{
    private readonly IRepository<ActivityLog, Guid> _repository;
    private readonly IClock _clock;

    public ActivityLogAppService(IRepository<ActivityLog, Guid> repository, IClock clock)
    {
        _repository = repository;
        _clock = clock;
    }

    public virtual async Task<ActivityLogDto> GetAsync(Guid id)
    {
        var entity = await _repository.GetAsync(id);
        return ObjectMapper.Map<ActivityLog, ActivityLogDto>(entity);
    }

    public virtual async Task<PagedResultDto<ActivityLogDto>> GetListAsync(ActivityLogGetListInput input)
    {
        var queryable = await _repository.GetQueryableAsync();

        queryable = queryable
            .WhereIf(!string.IsNullOrWhiteSpace(input.EntityType), x => x.EntityType == input.EntityType)
            .WhereIf(input.EntityId.HasValue, x => x.EntityId == input.EntityId!.Value)
            .WhereIf(input.UserId.HasValue, x => x.UserId == input.UserId!.Value);

        var totalCount = await AsyncExecuter.CountAsync(queryable);

        var sorting = string.IsNullOrWhiteSpace(input.Sorting)
            ? nameof(ActivityLog.Timestamp) + " DESC"
            : input.Sorting;

        queryable = queryable
            .OrderBy(sorting)
            .PageBy(input.SkipCount, input.MaxResultCount);

        var entities = await AsyncExecuter.ToListAsync(queryable);

        return new PagedResultDto<ActivityLogDto>(
            totalCount,
            ObjectMapper.Map<List<ActivityLog>, List<ActivityLogDto>>(entities));
    }

    public virtual async Task<ActivityLogDto> RecordAsync(CreateActivityLogDto input)
    {
        var entity = new ActivityLog(
            GuidGenerator.Create(),
            input.EntityType,
            input.EntityId,
            input.Action,
            input.UserId ?? CurrentUser.Id,
            input.DataJson,
            _clock.Now);

        await _repository.InsertAsync(entity, autoSave: true);

        return ObjectMapper.Map<ActivityLog, ActivityLogDto>(entity);
    }
}
