using System.Linq;
using System.Threading.Tasks;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Identity;
using Volo.Abp;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Identity;
using Volo.Abp.PermissionManagement;

namespace DevTracker.Access;

/// <summary>
/// Custom-role lifecycle management (roles.md "Custom Permissions"): create custom roles,
/// clone an existing role's permission grants into a new role, and delete custom roles.
/// Uses ABP Identity + Permission Management and records every mutation in the domain
/// security audit log. Guarded by <see cref="AccessPermissions.ManageRoles"/>.
/// </summary>
[Authorize(AccessPermissions.ManageRoles)]
public class RoleManagementAppService : DevTrackerAppService, IRoleManagementAppService
{
    private readonly IdentityRoleManager _roleManager;
    private readonly IIdentityRoleRepository _roleRepository;
    private readonly IPermissionManager _permissionManager;
    private readonly IAuditRecorder _auditRecorder;

    public RoleManagementAppService(
        IdentityRoleManager roleManager,
        IIdentityRoleRepository roleRepository,
        IPermissionManager permissionManager,
        IAuditRecorder auditRecorder)
    {
        _roleManager = roleManager;
        _roleRepository = roleRepository;
        _permissionManager = permissionManager;
        _auditRecorder = auditRecorder;
    }

    public async Task<IdentityRoleDto> CreateCustomRoleAsync(CreateCustomRoleInput input)
    {
        var role = new IdentityRole(GuidGenerator.Create(), input.Name.Trim(), CurrentTenant.Id)
        {
            IsStatic = false,
            IsPublic = true
        };

        (await _roleManager.CreateAsync(role)).CheckErrors();

        await _auditRecorder.RecordAsync("RoleCreated", "Role", role.Name);

        return ObjectMapper.Map<IdentityRole, IdentityRoleDto>(role);
    }

    public async Task<IdentityRoleDto> CloneRoleAsync(CloneRoleInput input)
    {
        var source = await _roleRepository.FindByNormalizedNameAsync(
            _roleManager.NormalizeKey(input.SourceName));

        if (source == null)
        {
            throw new UserFriendlyException($"Source role '{input.SourceName}' was not found.");
        }

        var target = new IdentityRole(GuidGenerator.Create(), input.NewName.Trim(), CurrentTenant.Id)
        {
            IsStatic = false,
            IsPublic = true
        };

        (await _roleManager.CreateAsync(target)).CheckErrors();

        var grants = await _permissionManager.GetAllAsync(
            RolePermissionValueProvider.ProviderName,
            source.Name);

        foreach (var grant in grants.Where(g => g.IsGranted))
        {
            await _permissionManager.SetAsync(
                grant.Name,
                RolePermissionValueProvider.ProviderName,
                target.Name,
                true);
        }

        await _auditRecorder.RecordAsync(
            "RoleCloned",
            "Role",
            target.Name,
            System.Text.Json.JsonSerializer.Serialize(new { Source = source.Name, Target = target.Name }));

        return ObjectMapper.Map<IdentityRole, IdentityRoleDto>(target);
    }

    public async Task DeleteCustomRoleAsync(CreateCustomRoleInput input)
    {
        var role = await _roleRepository.FindByNormalizedNameAsync(
            _roleManager.NormalizeKey(input.Name));

        if (role == null)
        {
            throw new UserFriendlyException($"Role '{input.Name}' was not found.");
        }

        if (role.IsStatic)
        {
            throw new UserFriendlyException($"Built-in role '{role.Name}' cannot be deleted.");
        }

        (await _roleManager.DeleteAsync(role)).CheckErrors();

        await _auditRecorder.RecordAsync("RoleDeleted", "Role", role.Name);
    }
}
