using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Collaboration.Watchers;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Collaboration.Watchers;

[Authorize(CollaborationPermissions.Watchers.Default)]
public class WatcherAppService :
    CrudAppService<
        Watcher,
        WatcherDto,
        Guid,
        WatcherGetListInput,
        CreateUpdateWatcherDto>,
    IWatcherAppService
{
    public WatcherAppService(IRepository<Watcher, Guid> repository)
        : base(repository)
    {
        GetPolicyName = CollaborationPermissions.Watchers.Default;
        GetListPolicyName = CollaborationPermissions.Watchers.Default;
        CreatePolicyName = CollaborationPermissions.Watchers.Manage;
        UpdatePolicyName = CollaborationPermissions.Watchers.Manage;
        DeletePolicyName = CollaborationPermissions.Watchers.Manage;
    }

    protected override async Task<IQueryable<Watcher>> CreateFilteredQueryAsync(WatcherGetListInput input)
    {
        var query = await Repository.GetQueryableAsync();

        return query
            .WhereIf(!string.IsNullOrWhiteSpace(input.EntityType), x => x.EntityType == input.EntityType)
            .WhereIf(input.EntityId.HasValue, x => x.EntityId == input.EntityId!.Value)
            .WhereIf(input.UserId.HasValue, x => x.UserId == input.UserId!.Value);
    }

    [Authorize(CollaborationPermissions.Watchers.Manage)]
    public override async Task<WatcherDto> CreateAsync(CreateUpdateWatcherDto input)
    {
        var duplicate = await Repository.AnyAsync(x =>
            x.EntityType == input.EntityType &&
            x.EntityId == input.EntityId &&
            x.UserId == input.UserId);

        if (duplicate)
        {
            throw new BusinessException(DevTrackerCollaborationErrorCodes.DuplicateWatcher);
        }

        var watcher = new Watcher(
            GuidGenerator.Create(),
            input.EntityType,
            input.EntityId,
            input.UserId);

        await Repository.InsertAsync(watcher, autoSave: true);

        return await MapToGetOutputDtoAsync(watcher);
    }

    protected override Task<Watcher> MapToEntityAsync(CreateUpdateWatcherDto createInput)
    {
        // Creation is handled in the overridden CreateAsync to enforce uniqueness.
        return Task.FromResult(new Watcher(
            GuidGenerator.Create(),
            createInput.EntityType,
            createInput.EntityId,
            createInput.UserId));
    }

    protected override Task MapToEntityAsync(CreateUpdateWatcherDto updateInput, Watcher entity)
    {
        // A watch subscription is immutable; nothing to update.
        return Task.CompletedTask;
    }
}
