using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Localization;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp;
using Volo.Abp.Application.Services;
using Volo.Abp.Authorization;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Hierarchy;

[Authorize(HierarchyPermissions.Workspaces.Default)]
public class WorkspaceAppService
    : CrudAppService<Workspace, WorkspaceDto, Guid, GetWorkspaceListInput, CreateUpdateWorkspaceDto>,
        IWorkspaceAppService
{
    private readonly IWorkItemScopeProvider _scopeProvider;
    private readonly IRepository<Project, Guid> _projectRepository;

    public WorkspaceAppService(
        IRepository<Workspace, Guid> repository,
        IWorkItemScopeProvider scopeProvider,
        IRepository<Project, Guid> projectRepository)
        : base(repository)
    {
        _scopeProvider = scopeProvider;
        _projectRepository = projectRepository;
        LocalizationResource = typeof(DevTrackerResource);
        GetPolicyName = HierarchyPermissions.Workspaces.Default;
        GetListPolicyName = HierarchyPermissions.Workspaces.Default;
        CreatePolicyName = HierarchyPermissions.Workspaces.Create;
        UpdatePolicyName = HierarchyPermissions.Workspaces.Update;
        DeletePolicyName = HierarchyPermissions.Workspaces.Delete;
    }

    public override async Task<WorkspaceDto> CreateAsync(CreateUpdateWorkspaceDto input)
    {
        await CheckDuplicateSlugAsync(input.Slug);
        return await base.CreateAsync(input);
    }

    public override async Task<WorkspaceDto> UpdateAsync(Guid id, CreateUpdateWorkspaceDto input)
    {
        await CheckDuplicateSlugAsync(input.Slug, id);
        return await base.UpdateAsync(id, input);
    }

    /// <summary>
    /// Reject a slug already used by another live (non-deleted) workspace, with a clear
    /// message rather than a generic 500 from the unique index.
    /// </summary>
    private async Task CheckDuplicateSlugAsync(string? slug, Guid? excludeId = null)
    {
        var normalized = slug?.Trim();
        if (string.IsNullOrEmpty(normalized))
        {
            return;
        }

        var clash = await Repository.FirstOrDefaultAsync(x =>
            x.Slug == normalized &&
            (!excludeId.HasValue || x.Id != excludeId.Value));

        if (clash != null)
        {
            throw new BusinessException(HierarchyErrorCodes.DuplicateWorkspaceSlug)
                .WithData("Slug", normalized);
        }
    }

    // A workspace is visible by-id only to users who may see a project inside it, own it, or hold
    // ViewAll — mirroring the list filter, which the base get-by-id path does not apply.
    protected override async Task<Workspace> GetEntityByIdAsync(Guid id)
    {
        var entity = await base.GetEntityByIdAsync(id);

        var scope = await _scopeProvider.GetScopeAsync();
        if (scope.ViewAll || entity.OwnerId == scope.UserId)
        {
            return entity;
        }

        var allowedIds = scope.AllowedProjectIds.ToList();
        var reachableProjectCount = allowedIds.Count == 0
            ? 0
            : await _projectRepository.CountAsync(p => p.WorkspaceId == id && allowedIds.Contains(p.Id));
        if (reachableProjectCount == 0)
        {
            throw new AbpAuthorizationException("You do not have access to this workspace.");
        }

        return entity;
    }

    protected override async Task<IQueryable<Workspace>> CreateFilteredQueryAsync(GetWorkspaceListInput input)
    {
        var query = await base.CreateFilteredQueryAsync(input);

        // Server-side visibility scoping (Priority 5): a user without ViewAll sees only
        // workspaces that contain a project they may see, or workspaces they own.
        var scope = await _scopeProvider.GetScopeAsync();
        if (!scope.ViewAll)
        {
            var allowedProjectIds = scope.AllowedProjectIds;
            var currentUserId = scope.UserId;

            // Materialise the workspace ids of the allowed projects first so the filter
            // translates to a SQL IN (...).
            List<Guid> allowedWorkspaceIds;
            if (allowedProjectIds.Count == 0)
            {
                allowedWorkspaceIds = new List<Guid>();
            }
            else
            {
                allowedWorkspaceIds = (await _projectRepository.GetListAsync(p => allowedProjectIds.Contains(p.Id)))
                    .Select(p => p.WorkspaceId)
                    .Distinct()
                    .ToList();
            }

            query = query.Where(x => allowedWorkspaceIds.Contains(x.Id) || x.OwnerId == currentUserId);
        }

        return query
            .WhereIf(input.Status.HasValue, x => x.Status == input.Status!.Value)
            .WhereIf(
                !input.Filter.IsNullOrWhiteSpace(),
                x => x.Title.Contains(input.Filter!) || x.Slug.Contains(input.Filter!));
    }
}
