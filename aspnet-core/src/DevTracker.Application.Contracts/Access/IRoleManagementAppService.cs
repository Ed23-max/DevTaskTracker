using System.Threading.Tasks;
using Volo.Abp.Application.Services;
using Volo.Abp.Identity;

namespace DevTracker.Access;

/// <summary>
/// Custom-role lifecycle management (roles.md "Custom Permissions"): administrators can
/// create custom roles, clone an existing role's permission grants into a new role, and
/// delete custom roles. Every mutation is recorded in the domain security audit log.
/// Guarded by AccessPermissions.ManageRoles.
/// </summary>
public interface IRoleManagementAppService : IApplicationService
{
    /// <summary>Creates a new custom (non-static) role.</summary>
    Task<IdentityRoleDto> CreateCustomRoleAsync(CreateCustomRoleInput input);

    /// <summary>Creates a new role copying all permission grants from an existing role.</summary>
    Task<IdentityRoleDto> CloneRoleAsync(CloneRoleInput input);

    /// <summary>Deletes a custom (non-static) role by name. Built-in static roles cannot be deleted.</summary>
    Task DeleteCustomRoleAsync(CreateCustomRoleInput input);
}
