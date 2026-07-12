using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Localization;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Hierarchy;

[Authorize(HierarchyPermissions.Modules.Default)]
public class ModuleAppService
    : CrudAppService<Module, ModuleDto, Guid, GetModuleListInput, CreateUpdateModuleDto>,
        IModuleAppService
{
    private readonly IWorkItemScopeProvider _scopeProvider;
    private readonly ProjectAccessGuard _accessGuard;

    public ModuleAppService(
        IRepository<Module, Guid> repository,
        IWorkItemScopeProvider scopeProvider,
        ProjectAccessGuard accessGuard)
        : base(repository)
    {
        _scopeProvider = scopeProvider;
        _accessGuard = accessGuard;
        LocalizationResource = typeof(DevTrackerResource);
        GetPolicyName = HierarchyPermissions.Modules.Default;
        GetListPolicyName = HierarchyPermissions.Modules.Default;
        CreatePolicyName = HierarchyPermissions.Modules.Create;
        UpdatePolicyName = HierarchyPermissions.Modules.Update;
        DeletePolicyName = HierarchyPermissions.Modules.Delete;
    }

    protected override async Task<Module> GetEntityByIdAsync(Guid id)
    {
        var entity = await base.GetEntityByIdAsync(id);
        await _accessGuard.EnsureProjectAsync(entity.ProjectId);
        return entity;
    }

    public override async Task<ModuleDto> CreateAsync(CreateUpdateModuleDto input)
    {
        await _accessGuard.EnsureProjectAsync(input.ProjectId);
        return await base.CreateAsync(input);
    }

    public override async Task<ModuleDto> UpdateAsync(Guid id, CreateUpdateModuleDto input)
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

    protected override async Task<IQueryable<Module>> CreateFilteredQueryAsync(GetModuleListInput input)
    {
        var query = await base.CreateFilteredQueryAsync(input);

        // Server-side visibility scoping (Priority 5): modules are visible only when their
        // project is in the user's allowed-project set (unless the user holds ViewAll).
        var scope = await _scopeProvider.GetScopeAsync();
        if (!scope.ViewAll)
        {
            var allowedProjectIds = scope.AllowedProjectIds;
            query = query.Where(x => allowedProjectIds.Contains(x.ProjectId));
        }

        return query
            .WhereIf(input.ProjectId.HasValue, x => x.ProjectId == input.ProjectId!.Value)
            .WhereIf(input.ProcessId.HasValue, x => x.ProcessId == input.ProcessId!.Value)
            .WhereIf(input.Status.HasValue, x => x.Status == input.Status!.Value)
            .WhereIf(
                !input.Filter.IsNullOrWhiteSpace(),
                x => x.Title.Contains(input.Filter!));
    }
}
