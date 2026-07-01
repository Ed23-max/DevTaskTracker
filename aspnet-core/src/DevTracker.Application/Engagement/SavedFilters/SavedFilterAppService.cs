using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Engagement.SavedFilters;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Services;
using Volo.Abp.Authorization;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Users;

namespace DevTracker.Engagement.SavedFilters;

/// <summary>
/// CRUD for saved filters. List/Get return the current user's own filters plus any shared
/// filters; create/update/delete operate only on the current user's own filters.
/// </summary>
public class SavedFilterAppService :
    CrudAppService<
        SavedFilter,
        SavedFilterDto,
        Guid,
        SavedFilterGetListInput,
        CreateUpdateSavedFilterDto,
        CreateUpdateSavedFilterDto>,
    ISavedFilterAppService
{
    public SavedFilterAppService(IRepository<SavedFilter, Guid> repository)
        : base(repository)
    {
        GetPolicyName = EngagementPermissions.SavedFilters.Default;
        GetListPolicyName = EngagementPermissions.SavedFilters.Default;
        CreatePolicyName = EngagementPermissions.SavedFilters.Manage;
        UpdatePolicyName = EngagementPermissions.SavedFilters.Manage;
        DeletePolicyName = EngagementPermissions.SavedFilters.Manage;
    }

    protected override async Task<IQueryable<SavedFilter>> CreateFilteredQueryAsync(SavedFilterGetListInput input)
    {
        var userId = CurrentUser.GetId();
        var query = await Repository.GetQueryableAsync();

        query = query.Where(x => x.UserId == userId || x.IsShared);

        if (!string.IsNullOrWhiteSpace(input.EntityType))
        {
            query = query.Where(x => x.EntityType == input.EntityType);
        }

        return query;
    }

    public override async Task<SavedFilterDto> GetAsync(Guid id)
    {
        await CheckGetPolicyAsync();

        var entity = await Repository.GetAsync(id);
        var userId = CurrentUser.GetId();

        if (entity.UserId != userId && !entity.IsShared)
        {
            throw new AbpAuthorizationException();
        }

        return await MapToGetOutputDtoAsync(entity);
    }

    public override async Task<SavedFilterDto> CreateAsync(CreateUpdateSavedFilterDto input)
    {
        await CheckCreatePolicyAsync();

        var entity = new SavedFilter(
            GuidGenerator.Create(),
            CurrentUser.GetId(),
            input.Name,
            input.EntityType,
            input.QueryJson,
            input.IsShared);

        await Repository.InsertAsync(entity, autoSave: true);

        return await MapToGetOutputDtoAsync(entity);
    }

    public override async Task<SavedFilterDto> UpdateAsync(Guid id, CreateUpdateSavedFilterDto input)
    {
        await CheckUpdatePolicyAsync();

        var entity = await GetOwnedEntityAsync(id);

        entity.SetDetails(input.Name, input.EntityType, input.QueryJson, input.IsShared);

        await Repository.UpdateAsync(entity, autoSave: true);

        return await MapToGetOutputDtoAsync(entity);
    }

    public override async Task DeleteAsync(Guid id)
    {
        await CheckDeletePolicyAsync();

        var entity = await GetOwnedEntityAsync(id);

        await Repository.DeleteAsync(entity, autoSave: true);
    }

    private async Task<SavedFilter> GetOwnedEntityAsync(Guid id)
    {
        var entity = await Repository.GetAsync(id);

        if (entity.UserId != CurrentUser.GetId())
        {
            throw new AbpAuthorizationException();
        }

        return entity;
    }
}
