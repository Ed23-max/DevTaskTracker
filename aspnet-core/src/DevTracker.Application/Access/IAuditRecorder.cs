using System.Threading.Tasks;
using Volo.Abp.DependencyInjection;

namespace DevTracker.Access;

/// <summary>
/// Records domain-specific security events (role/permission changes, resource-role
/// assignments, workflow transitions, approvals, denied access) into the
/// <c>PermissionAuditLog</c>. Complements ABP's built-in audit logging with a
/// first-class, queryable RBAC audit trail (roles.md "Audit").
/// </summary>
public interface IAuditRecorder : ITransientDependency
{
    /// <summary>
    /// Persists an audit record. The acting user is resolved automatically from the
    /// current session.
    /// </summary>
    /// <param name="action">The security action, e.g. "RoleCreated", "ResourceRoleAssigned".</param>
    /// <param name="targetType">The type of the affected target, e.g. "Role", "Project".</param>
    /// <param name="targetId">Optional identifier of the target.</param>
    /// <param name="dataJson">Optional structured JSON detail.</param>
    Task RecordAsync(string action, string targetType, string? targetId = null, string? dataJson = null);
}
