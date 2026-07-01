using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Organization;
using DevTracker.Permissions;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Users;

namespace DevTracker.Hierarchy;

/// <summary>
/// Default <see cref="IWorkItemScopeProvider"/>. Registered as a scoped dependency so the
/// computed scope is cached once per request (a single list query never recomputes it, and
/// sibling queries in the same request reuse it).
/// </summary>
public class WorkItemScopeProvider : IWorkItemScopeProvider, IScopedDependency
{
    private readonly ICurrentUser _currentUser;
    private readonly IPermissionChecker _permissionChecker;
    private readonly IRepository<ProjectMembership, Guid> _membershipRepository;
    private readonly IRepository<Project, Guid> _projectRepository;

    private HierarchyScope? _cached;

    public WorkItemScopeProvider(
        ICurrentUser currentUser,
        IPermissionChecker permissionChecker,
        IRepository<ProjectMembership, Guid> membershipRepository,
        IRepository<Project, Guid> projectRepository)
    {
        _currentUser = currentUser;
        _permissionChecker = permissionChecker;
        _membershipRepository = membershipRepository;
        _projectRepository = projectRepository;
    }

    public async Task<HierarchyScope> GetScopeAsync()
    {
        if (_cached != null)
        {
            return _cached;
        }

        var userId = _currentUser.Id;

        // Client/Guest are limited to client-visible work items regardless of anything else.
        var clientVisibleOnly =
            _currentUser.IsInRole(DevTrackerRoles.Client) ||
            _currentUser.IsInRole(DevTrackerRoles.Guest);

        // Oversight roles hold ViewAll → bypass membership scoping entirely.
        var viewAll = await _permissionChecker.IsGrantedAsync(HierarchyPermissions.ViewAll);

        if (viewAll || userId == null)
        {
            return _cached = new HierarchyScope
            {
                ViewAll = viewAll,
                UserId = userId,
                AllowedProjectIds = Array.Empty<Guid>(),
                ClientVisibleOnly = clientVisibleOnly
            };
        }

        // Materialise the allowed project-id set first so the downstream Where(ids.Contains(...))
        // translates to a SQL IN (...): projects the user is a member of + projects they own.
        var memberProjectIds = (await _membershipRepository.GetListAsync(x => x.UserId == userId.Value))
            .Select(x => x.ProjectId);

        var ownedProjectIds = (await _projectRepository.GetListAsync(x => x.OwnerId == userId.Value))
            .Select(x => x.Id);

        var allowedProjectIds = memberProjectIds
            .Concat(ownedProjectIds)
            .Distinct()
            .ToList();

        return _cached = new HierarchyScope
        {
            ViewAll = false,
            UserId = userId,
            AllowedProjectIds = allowedProjectIds,
            ClientVisibleOnly = clientVisibleOnly
        };
    }
}
