namespace DevTracker.Permissions;

/// <summary>
/// Permission names for the Agile bounded context (sprints, boards, releases,
/// milestones, goals, roadmaps, charts).
/// </summary>
public static class AgilePermissions
{
    public const string GroupName = "DevTracker.Agile";

    public static class Sprints
    {
        public const string Default = GroupName + ".Sprints";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
        public const string Start = Default + ".Start";
        public const string Complete = Default + ".Complete";
        public const string Plan = Default + ".Plan";
    }

    public static class Boards
    {
        public const string Default = GroupName + ".Boards";
        public const string Manage = Default + ".Manage";
    }

    public static class Milestones
    {
        public const string Default = GroupName + ".Milestones";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
    }

    public static class Releases
    {
        public const string Default = GroupName + ".Releases";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
        public const string Release = Default + ".Release";
        public const string Approve = Default + ".Approve";
    }

    public static class Goals
    {
        public const string Default = GroupName + ".Goals";
        public const string Manage = Default + ".Manage";
    }

    public static class Roadmaps
    {
        public const string Default = GroupName + ".Roadmaps";
        public const string Manage = Default + ".Manage";
    }

    public static class Charts
    {
        public const string Default = GroupName + ".Charts";
    }
}
