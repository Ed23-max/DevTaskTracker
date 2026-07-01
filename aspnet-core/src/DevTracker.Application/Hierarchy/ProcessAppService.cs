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

[Authorize(HierarchyPermissions.Processes.Default)]
public class ProcessAppService
    : CrudAppService<Process, ProcessDto, Guid, GetProcessListInput, CreateUpdateProcessDto>,
        IProcessAppService
{
    public ProcessAppService(IRepository<Process, Guid> repository)
        : base(repository)
    {
        LocalizationResource = typeof(DevTrackerResource);
        GetPolicyName = HierarchyPermissions.Processes.Default;
        GetListPolicyName = HierarchyPermissions.Processes.Default;
        CreatePolicyName = HierarchyPermissions.Processes.Create;
        UpdatePolicyName = HierarchyPermissions.Processes.Update;
        DeletePolicyName = HierarchyPermissions.Processes.Delete;
    }

    protected override async Task<IQueryable<Process>> CreateFilteredQueryAsync(GetProcessListInput input)
    {
        var query = await base.CreateFilteredQueryAsync(input);
        return query
            .WhereIf(input.ProjectId.HasValue, x => x.ProjectId == input.ProjectId!.Value)
            .WhereIf(input.Status.HasValue, x => x.Status == input.Status!.Value)
            .WhereIf(
                !input.Filter.IsNullOrWhiteSpace(),
                x => x.Title.Contains(input.Filter!));
    }
}
