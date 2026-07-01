using System;
using DevTracker.Common;
using Volo.Abp;

namespace DevTracker.Access;

/// <summary>
/// Grants a role scoped to a single resource instance (per roles.md "Project Scope").
/// For example a Tech Lead over Project A only, or a Client over a specific workspace.
/// The tuple (<see cref="ResourceType"/>, <see cref="ResourceId"/>, <see cref="UserId"/>,
/// <see cref="ScopeRole"/>) is unique — a user holds a given scope-role over a given
/// resource at most once.
/// </summary>
/// <remarks>
/// This is deliberately independent from ABP's global (tenant-wide) role assignments:
/// a global role grants a capability everywhere, whereas a <see cref="ResourceMember"/>
/// grant narrows a role to one resource. Cross-aggregate identifiers (the target
/// resource and the user) are referenced by <see cref="Guid"/> id only.
/// </remarks>
public class ResourceMember : DevTrackerAggregateRoot
{
    /// <summary>
    /// The kind of resource being scoped, using a stable key from
    /// <see cref="DevTrackerEntityTypes"/> (e.g. "Project", "Workspace", "Module").
    /// </summary>
    public virtual string ResourceType { get; protected set; } = string.Empty;

    /// <summary>Identifier of the specific resource instance the grant applies to.</summary>
    public virtual Guid ResourceId { get; protected set; }

    /// <summary>The user receiving the scoped role.</summary>
    public virtual Guid UserId { get; protected set; }

    /// <summary>
    /// The role granted within the scope of the resource. Typically one of
    /// <see cref="DevTrackerRoles"/>, but any role name is permitted so custom roles
    /// can also be scoped.
    /// </summary>
    public virtual string ScopeRole { get; protected set; } = string.Empty;

    protected ResourceMember()
    {
    }

    public ResourceMember(
        Guid id,
        string resourceType,
        Guid resourceId,
        Guid userId,
        string scopeRole,
        Guid? tenantId = null)
        : base(id)
    {
        SetResource(resourceType, resourceId);
        UserId = userId;
        SetScopeRole(scopeRole);
        TenantId = tenantId;
    }

    private void SetResource(string resourceType, Guid resourceId)
    {
        ResourceType = Check.NotNullOrWhiteSpace(
            resourceType, nameof(resourceType), DevTrackerFieldLengths.NameMax);
        ResourceId = resourceId;
    }

    private void SetScopeRole(string scopeRole)
    {
        ScopeRole = Check.NotNullOrWhiteSpace(
            scopeRole, nameof(scopeRole), DevTrackerFieldLengths.NameMax);
    }
}
