using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Agile;
using Volo.Abp.Authorization;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Hierarchy;

/// <summary>
/// Server-side project-membership guard shared by every service that exposes project-scoped
/// data. It reuses <see cref="IWorkItemScopeProvider"/> (memberships ∪ owned projects, bypassed
/// by <c>DevTracker.Hierarchy.ViewAll</c>) as the single source of truth, and adds the checks the
/// scope provider's list filter does NOT cover: get-by-id, mutations, and the sibling
/// Agile/Collaboration/Engagement services that take a raw <c>projectId</c>/entity id.
///
/// A caller without <c>ViewAll</c> may only touch a project they are a member or owner of; any
/// other project id (or an entity that resolves to one) yields a 403 via
/// <see cref="AbpAuthorizationException"/>.
/// </summary>
public class ProjectAccessGuard : IScopedDependency
{
    private readonly IWorkItemScopeProvider _scopeProvider;
    private readonly IRepository<WorkItem, Guid> _workItemRepository;
    private readonly IRepository<Process, Guid> _processRepository;
    private readonly IRepository<Module, Guid> _moduleRepository;
    private readonly IRepository<Sprint, Guid> _sprintRepository;
    private readonly IRepository<Project, Guid> _projectRepository;

    public ProjectAccessGuard(
        IWorkItemScopeProvider scopeProvider,
        IRepository<WorkItem, Guid> workItemRepository,
        IRepository<Process, Guid> processRepository,
        IRepository<Module, Guid> moduleRepository,
        IRepository<Sprint, Guid> sprintRepository,
        IRepository<Project, Guid> projectRepository)
    {
        _scopeProvider = scopeProvider;
        _workItemRepository = workItemRepository;
        _processRepository = processRepository;
        _moduleRepository = moduleRepository;
        _sprintRepository = sprintRepository;
        _projectRepository = projectRepository;
    }

    /// <summary>True when the current user may see/act on the given project.</summary>
    public async Task<bool> CanAccessProjectAsync(Guid projectId)
    {
        var scope = await _scopeProvider.GetScopeAsync();
        return scope.ViewAll || scope.AllowedProjectIds.Contains(projectId);
    }

    /// <summary>Throws 403 unless the current user may see/act on the given project.</summary>
    public async Task EnsureProjectAsync(Guid projectId)
    {
        if (!await CanAccessProjectAsync(projectId))
        {
            throw new AbpAuthorizationException(
                "You are not a member of the project this resource belongs to.");
        }
    }

    /// <summary>
    /// The set of project ids the caller may see, or <c>null</c> when the caller holds
    /// <c>ViewAll</c> (meaning "all projects" — do not filter). Use to scope list queries whose
    /// entity carries a <c>ProjectId</c>.
    /// </summary>
    public async Task<IReadOnlyCollection<Guid>?> AllowedProjectIdsOrAllAsync()
    {
        var scope = await _scopeProvider.GetScopeAsync();
        return scope.ViewAll ? null : scope.AllowedProjectIds;
    }

    /// <summary>
    /// Throws 403 unless the current user may access the project that the given
    /// (entityType, entityId) belongs to. Handles every entity type the app attaches
    /// comments/attachments/activity/references to: WorkItem, Project, Process, Module, Sprint.
    /// An unresolvable or unknown entity type fails closed (denied) for a non-ViewAll caller.
    /// </summary>
    public async Task EnsureEntityAsync(string? entityType, Guid entityId)
    {
        var scope = await _scopeProvider.GetScopeAsync();
        if (scope.ViewAll)
        {
            return;
        }

        var projectId = await ResolveProjectIdAsync(entityType, entityId);
        if (projectId == null || !scope.AllowedProjectIds.Contains(projectId.Value))
        {
            throw new AbpAuthorizationException(
                "You are not a member of the project this resource belongs to.");
        }
    }

    private async Task<Guid?> ResolveProjectIdAsync(string? entityType, Guid entityId)
    {
        switch (entityType)
        {
            case "WorkItem":
                return (await _workItemRepository.FindAsync(entityId))?.ProjectId;
            case "Process":
                return (await _processRepository.FindAsync(entityId))?.ProjectId;
            case "Module":
                return (await _moduleRepository.FindAsync(entityId))?.ProjectId;
            case "Sprint":
                return (await _sprintRepository.FindAsync(entityId))?.ProjectId;
            case "Project":
                return (await _projectRepository.FindAsync(entityId))?.Id;
            default:
                return null;
        }
    }
}
