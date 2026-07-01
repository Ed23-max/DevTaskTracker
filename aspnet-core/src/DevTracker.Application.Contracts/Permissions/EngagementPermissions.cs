namespace DevTracker.Permissions;

/// <summary>
/// Permission name constants for the Engagement bounded context (standups, notifications,
/// saved filters, reports, dashboards and analytics read models).
/// </summary>
public static class EngagementPermissions
{
    public const string GroupName = "DevTracker.Engagement";

    public static class Standups
    {
        public const string Default = GroupName + ".Standups";
        public const string Submit = Default + ".Submit";
        public const string ViewAll = Default + ".ViewAll";
        public const string Delete = Default + ".Delete";
    }

    public static class Notifications
    {
        public const string Default = GroupName + ".Notifications";
        public const string Manage = Default + ".Manage";
    }

    public static class SavedFilters
    {
        public const string Default = GroupName + ".SavedFilters";
        public const string Manage = Default + ".Manage";
    }

    public static class Reports
    {
        public const string Default = GroupName + ".Reports";
        public const string Export = Default + ".Export";
    }

    public static class Dashboards
    {
        public const string Default = GroupName + ".Dashboards";
    }

    public static class Analytics
    {
        public const string Default = GroupName + ".Analytics";
    }
}
