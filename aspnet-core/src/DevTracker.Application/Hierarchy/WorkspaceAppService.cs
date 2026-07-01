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

[Authorize(HierarchyPermissions.Workspaces.Default)]
public class WorkspaceAppService
    : CrudAppService<Workspace, WorkspaceDto, Guid, GetWorkspaceListInput, CreateUpdateWorkspaceDto>,
        IWorkspaceAppService
{
    public WorkspaceAppService(IRepository<Workspace, Guid> repository)
        : base(repository)
    {
        LocalizationResource = typeof(DevTrackerResource);
        GetPolicyName = HierarchyPermissions.Workspaces.Default;
        GetListPolicyName = HierarchyPermissions.Workspaces.Default;
        CreatePolicyName = HierarchyPermissions.Workspaces.Create;
        UpdatePolicyName = HierarchyPermissions.Workspaces.Update;
        DeletePolicyName = HierarchyPermissions.Workspaces.Delete;
    }

    protected override async Task<IQueryable<Workspace>> CreateFilteredQueryAsync(GetWorkspaceListInput input)
    {
        var query = await base.CreateFilteredQueryAsync(input);
        return query
            .WhereIf(input.Status.HasValue, x => x.Status == input.Status!.Value)
            .WhereIf(
                !input.Filter.IsNullOrWhiteSpace(),
                x => x.Title.Contains(input.Filter!) || x.Slug.Contains(input.Filter!));
    }
}
