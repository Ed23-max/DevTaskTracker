namespace DevTracker.Permissions;

/// <summary>
/// Permission names for the Organization bounded context (departments, teams,
/// project memberships, invitations and member profiles).
/// </summary>
public static class OrganizationPermissions
{
    public const string GroupName = "DevTracker.Organization";

    public static class Departments
    {
        public const string Default = GroupName + ".Departments";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
    }

    public static class Teams
    {
        public const string Default = GroupName + ".Teams";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
        public const string ManageMembers = Default + ".ManageMembers";
    }

    public static class ProjectMemberships
    {
        public const string Default = GroupName + ".ProjectMemberships";
        public const string Create = Default + ".Create";
        public const string Delete = Default + ".Delete";
        public const string Assign = Default + ".Assign";
    }

    public static class Invitations
    {
        public const string Default = GroupName + ".Invitations";
        public const string Create = Default + ".Create";
        public const string Revoke = Default + ".Revoke";
    }

    public static class MemberProfiles
    {
        public const string Default = GroupName + ".MemberProfiles";
        public const string Update = Default + ".Update";
        public const string ManageSkills = Default + ".ManageSkills";
    }
}
