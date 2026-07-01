using System;
using Volo.Abp;
using Volo.Abp.Domain.Entities.Auditing;
using Volo.Abp.MultiTenancy;

namespace DevTracker.Access;

/// <summary>
/// Domain-specific security audit record complementing ABP's built-in audit logging.
/// Captures role/permission/workflow and access-control events (per roles.md "Audit":
/// permission changes, role changes, user assignments, denied access, approvals,
/// workflow transitions) in a queryable, first-class form.
/// </summary>
public class PermissionAuditLog : FullAuditedAggregateRoot<Guid>, IMultiTenant
{
    /// <summary>Owning tenant (null for host-level events).</summary>
    public virtual Guid? TenantId { get; protected set; }

    /// <summary>The user who performed the action (null for system/anonymous events).</summary>
    public virtual Guid? ActorUserId { get; protected set; }

    /// <summary>
    /// The security action recorded, e.g. "RoleCreated", "PermissionGranted",
    /// "ResourceRoleAssigned", "WorkflowTransition", "AccessDenied".
    /// </summary>
    public virtual string Action { get; protected set; } = string.Empty;

    /// <summary>The type of the target the action applied to, e.g. "Role", "User", "Project".</summary>
    public virtual string TargetType { get; protected set; } = string.Empty;

    /// <summary>Identifier (id or name) of the target, when applicable.</summary>
    public virtual string? TargetId { get; protected set; }

    /// <summary>Structured JSON payload with event-specific detail (before/after, etc.).</summary>
    public virtual string? DataJson { get; protected set; }

    /// <summary>UTC moment the event occurred.</summary>
    public virtual DateTime Timestamp { get; protected set; }

    protected PermissionAuditLog()
    {
    }

    public PermissionAuditLog(
        Guid id,
        Guid? actorUserId,
        string action,
        string targetType,
        string? targetId,
        string? dataJson,
        DateTime timestamp,
        Guid? tenantId = null)
        : base(id)
    {
        ActorUserId = actorUserId;
        Action = Check.NotNullOrWhiteSpace(action, nameof(action), DevTrackerFieldLengths.NameMax);
        TargetType = Check.NotNullOrWhiteSpace(targetType, nameof(targetType), DevTrackerFieldLengths.NameMax);
        TargetId = Check.Length(targetId, nameof(targetId), DevTrackerFieldLengths.SlugMax);
        DataJson = Check.Length(dataJson, nameof(dataJson), DevTrackerFieldLengths.DescriptionMax);
        Timestamp = timestamp;
        TenantId = tenantId;
    }
}
