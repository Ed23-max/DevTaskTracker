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
    public ModuleAppService(IRepository<Module, Guid> repository)
        : base(repository)
    {
        LocalizationResource = typeof(DevTrackerResource);
        GetPolicyName = HierarchyPermissions.Modules.Default;
        GetListPolicyName = HierarchyPermissions.Modules.Default;
        CreatePolicyName = HierarchyPermissions.Modules.Create;
        UpdatePolicyName = HierarchyPermissions.Modules.Update;
        DeletePolicyName = HierarchyPermissions.Modules.Delete;
    }

    protected override async Task<IQueryable<Module>> CreateFilteredQueryAsync(GetModuleListInput input)
    {
        var query = await base.CreateFilteredQueryAsync(input);
        return query
            .WhereIf(input.ProjectId.HasValue, x => x.ProjectId == input.ProjectId!.Value)
            .WhereIf(input.ProcessId.HasValue, x => x.ProcessId == input.ProcessId!.Value)
            .WhereIf(input.Status.HasValue, x => x.Status == input.Status!.Value)
            .WhereIf(
                !input.Filter.IsNullOrWhiteSpace(),
                x => x.Title.Contains(input.Filter!));
    }
}
