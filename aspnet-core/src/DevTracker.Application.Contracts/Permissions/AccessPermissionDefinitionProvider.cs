using DevTracker.Localization;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Localization;

namespace DevTracker.Permissions;

/// <summary>
/// Registers the Access (RBAC) permission group and its permission tree. Discovered
/// automatically by ABP; new permissions can be added here without touching any other
/// context, satisfying roles.md "New permissions should be registerable through ABP
/// PermissionDefinitionProvider".
/// </summary>
public class AccessPermissionDefinitionProvider : PermissionDefinitionProvider
{
    public override void Define(IPermissionDefinitionContext context)
    {
        var group = context.AddGroup(
            AccessPermissions.GroupName,
            L("Permission:Access"));

        group.AddPermission(AccessPermissions.ManageRoles, L("Permission:ManageRoles"));
        group.AddPermission(AccessPermissions.ManagePermissions, L("Permission:ManagePermissions"));
        group.AddPermission(AccessPermissions.ManageUsers, L("Permission:ManageUsers"));
        group.AddPermission(AccessPermissions.AssignResourceRole, L("Permission:AssignResourceRole"));
        group.AddPermission(AccessPermissions.ViewResourceMembers, L("Permission:ViewResourceMembers"));
        group.AddPermission(AccessPermissions.ViewAuditLog, L("Permission:ViewAuditLog"));

        var customRoles = group.AddPermission(
            AccessPermissions.CustomRoles.Default,
            L("Permission:CustomRoles"));
        customRoles.AddChild(AccessPermissions.CustomRoles.Create, L("Permission:CustomRoles.Create"));
        customRoles.AddChild(AccessPermissions.CustomRoles.Update, L("Permission:CustomRoles.Update"));
        customRoles.AddChild(AccessPermissions.CustomRoles.Delete, L("Permission:CustomRoles.Delete"));
        customRoles.AddChild(AccessPermissions.CustomRoles.Clone, L("Permission:CustomRoles.Clone"));
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<DevTrackerResource>(name);
    }
}
