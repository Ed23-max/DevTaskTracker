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

[Authorize(HierarchyPermissions.Projects.Default)]
public class ProjectAppService
    : CrudAppService<Project, ProjectDto, Guid, GetProjectListInput, CreateUpdateProjectDto>,
        IProjectAppService
{
    public ProjectAppService(IRepository<Project, Guid> repository)
        : base(repository)
    {
        LocalizationResource = typeof(DevTrackerResource);
        GetPolicyName = HierarchyPermissions.Projects.Default;
        GetListPolicyName = HierarchyPermissions.Projects.Default;
        CreatePolicyName = HierarchyPermissions.Projects.Create;
        UpdatePolicyName = HierarchyPermissions.Projects.Update;
        DeletePolicyName = HierarchyPermissions.Projects.Delete;
    }

    protected override async Task<IQueryable<Project>> CreateFilteredQueryAsync(GetProjectListInput input)
    {
        var query = await base.CreateFilteredQueryAsync(input);
        return query
            .WhereIf(input.WorkspaceId.HasValue, x => x.WorkspaceId == input.WorkspaceId!.Value)
            .WhereIf(input.CompanyId.HasValue, x => x.CompanyId == input.CompanyId!.Value)
            .WhereIf(input.Status.HasValue, x => x.Status == input.Status!.Value)
            .WhereIf(
                !input.Filter.IsNullOrWhiteSpace(),
                x => x.Title.Contains(input.Filter!) || x.Key.Contains(input.Filter!));
    }
}
