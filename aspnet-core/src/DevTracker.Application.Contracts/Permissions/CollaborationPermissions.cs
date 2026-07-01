namespace DevTracker.Permissions;

/// <summary>
/// Permission names for the Collaboration bounded context (comments, attachments,
/// checklists, labels, work-item links, time logs, watchers and the activity feed).
/// </summary>
public static class CollaborationPermissions
{
    public const string GroupName = "DevTracker.Collaboration";

    public static class Comments
    {
        public const string Default = GroupName + ".Comments";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
    }

    public static class Attachments
    {
        public const string Default = GroupName + ".Attachments";
        public const string Create = Default + ".Create";
        public const string Delete = Default + ".Delete";
    }

    public static class Checklists
    {
        public const string Default = GroupName + ".Checklists";
        public const string Manage = Default + ".Manage";
    }

    public static class Labels
    {
        public const string Default = GroupName + ".Labels";
        public const string Manage = Default + ".Manage";
    }

    public static class Links
    {
        public const string Default = GroupName + ".Links";
        public const string Manage = Default + ".Manage";
    }

    public static class TimeLogs
    {
        public const string Default = GroupName + ".TimeLogs";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
        public const string View = Default + ".View";
    }

    public static class Watchers
    {
        public const string Default = GroupName + ".Watchers";
        public const string Manage = Default + ".Manage";
    }

    public static class Activity
    {
        public const string Default = GroupName + ".Activity";
    }
}
