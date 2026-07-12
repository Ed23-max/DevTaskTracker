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
    private readonly ProjectAccessGuard _accessGuard;

    public ProjectAppService(
        IRepository<Project, Guid> repository,
        IWorkItemScopeProvider scopeProvider,
        ProjectAccessGuard accessGuard)
        : base(repository)
    {
        _scopeProvider = scopeProvider;
        _accessGuard = accessGuard;
        LocalizationResource = typeof(DevTrackerResource);
        GetPolicyName = HierarchyPermissions.Projects.Default;
        GetListPolicyName = HierarchyPermissions.Projects.Default;
        CreatePolicyName = HierarchyPermissions.Projects.Create;
        UpdatePolicyName = HierarchyPermissions.Projects.Update;
        DeletePolicyName = HierarchyPermissions.Projects.Delete;
    }

    public override async Task<ProjectDto> CreateAsync(CreateUpdateProjectDto input)
    {
        await CheckDuplicateKeyAsync(input.WorkspaceId, input.Key);
        return await base.CreateAsync(input);
    }

    public override async Task<ProjectDto> UpdateAsync(Guid id, CreateUpdateProjectDto input)
    {
        await CheckDuplicateKeyAsync(input.WorkspaceId, input.Key, id);
        return await base.UpdateAsync(id, input);
    }

    /// <summary>
    /// Reject a project key that's already used by another live (non-deleted) project in
    /// the same workspace, with a clear message — rather than letting it hit the unique
    /// index and surface as a generic 500. The DB index is the source of truth; this is UX.
    /// </summary>
    private async Task CheckDuplicateKeyAsync(Guid workspaceId, string? key, Guid? excludeId = null)
    {
        var normalized = key?.Trim().ToUpperInvariant();
        if (string.IsNullOrEmpty(normalized))
        {
            return;
        }

        var clash = await Repository.FirstOrDefaultAsync(x =>
            x.WorkspaceId == workspaceId &&
            x.Key == normalized &&
            (!excludeId.HasValue || x.Id != excludeId.Value));

        if (clash != null)
        {
            throw new BusinessException(HierarchyErrorCodes.DuplicateProjectKey)
                .WithData("Key", normalized);
        }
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
    // A user may only read/update/delete a project they are a member or owner of. GetAsync and
    // the base Update/Delete paths route through here; the list filter does not cover get-by-id.
    protected override async Task<Project> GetEntityByIdAsync(Guid id)
    {
        var entity = await base.GetEntityByIdAsync(id);
        await _accessGuard.EnsureProjectAsync(entity.Id);
        return entity;
    }

    protected override async Task DeleteByIdAsync(Guid id)
    {
        await _accessGuard.EnsureProjectAsync(id);
        await base.DeleteByIdAsync(id);
    }

    [Authorize(HierarchyPermissions.Projects.Update)]
    public virtual async Task<ProjectDto> RecordDeployAsync(Guid id)
    {
        var entity = await Repository.GetAsync(id);
        await _accessGuard.EnsureProjectAsync(entity.Id);
        entity.RecordDeploy(Clock.Now);
        await Repository.UpdateAsync(entity, autoSave: true);
        return await MapToGetOutputDtoAsync(entity);
    }
}
