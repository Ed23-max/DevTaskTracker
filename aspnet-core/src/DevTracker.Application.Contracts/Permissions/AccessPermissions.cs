namespace DevTracker.Permissions;

/// <summary>
/// Permission names for the Access (RBAC) bounded context. These govern the
/// administration of roles/permissions/users, resource-scoped role assignment,
/// and access to the domain security audit log (see roles.md "Custom Permissions"
/// and "Audit").
/// </summary>
public static class AccessPermissions
{
    public const string GroupName = "DevTracker.Access";

    /// <summary>Create/clone/delete custom roles and manage their grants.</summary>
    public const string ManageRoles = GroupName + ".ManageRoles";

    /// <summary>Define, grant, override and disable permissions.</summary>
    public const string ManagePermissions = GroupName + ".ManagePermissions";

    /// <summary>Manage user accounts and their global role membership.</summary>
    public const string ManageUsers = GroupName + ".ManageUsers";

    /// <summary>Grant or revoke a role scoped to a specific resource instance.</summary>
    public const string AssignResourceRole = GroupName + ".AssignResourceRole";

    /// <summary>View the resource-scoped role memberships of a resource.</summary>
    public const string ViewResourceMembers = GroupName + ".ViewResourceMembers";

    /// <summary>Read the domain security audit log.</summary>
    public const string ViewAuditLog = GroupName + ".ViewAuditLog";

    /// <summary>
    /// Fine-grained actions for custom-role lifecycle management, reflecting
    /// roles.md "Administrators should be able to: create custom roles, clone roles".
    /// </summary>
    public static class CustomRoles
    {
        public const string Default = GroupName + ".CustomRoles";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
        public const string Clone = Default + ".Clone";
    }
}
