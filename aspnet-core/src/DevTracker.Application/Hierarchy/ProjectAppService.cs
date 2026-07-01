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
    private readonly IWorkItemScopeProvider _scopeProvider;

    public ProjectAppService(IRepository<Project, Guid> repository, IWorkItemScopeProvider scopeProvider)
        : base(repository)
    {
        _scopeProvider = scopeProvider;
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

        // Server-side visibility scoping (Priority 5): a user without ViewAll sees only
        // projects they are a member of (ProjectMembership) or that they own.
        var scope = await _scopeProvider.GetScopeAsync();
        if (!scope.ViewAll)
        {
            var allowedProjectIds = scope.AllowedProjectIds;
            var currentUserId = scope.UserId;
            query = query.Where(x => allowedProjectIds.Contains(x.Id) || x.OwnerId == currentUserId);
        }

        return query
            .WhereIf(input.WorkspaceId.HasValue, x => x.WorkspaceId == input.WorkspaceId!.Value)
            .WhereIf(input.Status.HasValue, x => x.Status == input.Status!.Value)
            .WhereIf(
                !input.Filter.IsNullOrWhiteSpace(),
                x => x.Title.Contains(input.Filter!) || x.Key.Contains(input.Filter!));
    }

    /// <summary>
    /// Records a deployment for the project (POST /api/app/project/{id}/record-deploy).
    /// Surfaces "last deployed" so reviewers see real movement. Gated on Projects.Update.
    /// </summary>
    [Authorize(HierarchyPermissions.Projects.Update)]
    public virtual async Task<ProjectDto> RecordDeployAsync(Guid id)
    {
        var entity = await Repository.GetAsync(id);
        entity.RecordDeploy(Clock.Now);
        await Repository.UpdateAsync(entity, autoSave: true);
        return await MapToGetOutputDtoAsync(entity);
    }
}
