using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DevTracker.Hierarchy;

/// <summary>
/// Computes the current user's server-side data-visibility scope for the DevTracker
/// hierarchy (Workspaces → Projects → Processes → Modules → WorkItems).
///
/// The scope is derived entirely from server-side state (<c>ICurrentUser</c>,
/// granted permissions and <c>ProjectMembership</c> rows) so it can NOT be widened by a
/// client-supplied query parameter such as <c>AssigneeId</c>. Callers materialise the
/// allowed project-id set first and then apply <c>Where(x =&gt; ids.Contains(...))</c> so the
/// filter translates cleanly to a SQL <c>IN (...)</c>.
/// </summary>
public interface IWorkItemScopeProvider
{
    /// <summary>
    /// Returns (and caches for the lifetime of the request) the current user's visibility
    /// scope: whether they bypass membership scoping (<see cref="HierarchyScope.ViewAll"/>),
    /// the set of project ids they may see, and whether they are limited to client-visible
    /// work items only.
    /// </summary>
    Task<HierarchyScope> GetScopeAsync();
}

/// <summary>
/// Immutable snapshot of the current user's hierarchy visibility scope.
/// </summary>
public sealed class HierarchyScope
{
    /// <summary>
    /// True when the user holds <c>DevTracker.Hierarchy.ViewAll</c> (oversight roles):
    /// membership scoping is bypassed and every workspace/project/item is visible.
    /// </summary>
    public bool ViewAll { get; init; }

    /// <summary>The current user's id, or null for an unauthenticated request.</summary>
    public Guid? UserId { get; init; }

    /// <summary>
    /// Project ids the user may see: projects they are a <c>ProjectMembership</c> member of
    /// PLUS projects they own (<c>Project.OwnerId</c>). Empty when <see cref="ViewAll"/> is true
    /// (scoping is skipped entirely) or when the user has no accessible projects.
    /// </summary>
    public IReadOnlyCollection<Guid> AllowedProjectIds { get; init; } = Array.Empty<Guid>();

    /// <summary>
    /// True when the user is in the <c>Client</c> or <c>Guest</c> role: work-item queries must
    /// additionally return only <c>ClientVisible == true</c> items so half-finished work is never
    /// exposed. Independent of <see cref="ViewAll"/> (a client would not normally hold ViewAll,
    /// but if they did they would still be limited to client-visible items).
    /// </summary>
    public bool ClientVisibleOnly { get; init; }
}
