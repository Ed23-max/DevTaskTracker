namespace DevTracker.Permissions;

/// <summary>
/// Permission names for the Hierarchy bounded context (Workspaces → Companies →
/// Projects → Processes → Modules → WorkItems). Each level exposes the full action
/// matrix; WorkItems additionally expose workflow-move permissions.
/// </summary>
public static class HierarchyPermissions
{
    public const string GroupName = "DevTracker.Hierarchy";

    public static class Workspaces
    {
        public const string Default = GroupName + ".Workspaces";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
        public const string Assign = Default + ".Assign";
        public const string Approve = Default + ".Approve";
        public const string Reject = Default + ".Reject";
        public const string Archive = Default + ".Archive";
        public const string Restore = Default + ".Restore";
        public const string Export = Default + ".Export";
        public const string Import = Default + ".Import";
        public const string ManagePermissions = Default + ".ManagePermissions";
    }

    public static class Companies
    {
        public const string Default = GroupName + ".Companies";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
        public const string Assign = Default + ".Assign";
        public const string Approve = Default + ".Approve";
        public const string Reject = Default + ".Reject";
        public const string Archive = Default + ".Archive";
        public const string Restore = Default + ".Restore";
        public const string Export = Default + ".Export";
        public const string Import = Default + ".Import";
        public const string ManagePermissions = Default + ".ManagePermissions";
    }

    public static class Projects
    {
        public const string Default = GroupName + ".Projects";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
        public const string Assign = Default + ".Assign";
        public const string Approve = Default + ".Approve";
        public const string Reject = Default + ".Reject";
        public const string Archive = Default + ".Archive";
        public const string Restore = Default + ".Restore";
        public const string Export = Default + ".Export";
        public const string Import = Default + ".Import";
        public const string ManagePermissions = Default + ".ManagePermissions";
    }

    public static class Processes
    {
        public const string Default = GroupName + ".Processes";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
        public const string Assign = Default + ".Assign";
        public const string Approve = Default + ".Approve";
        public const string Reject = Default + ".Reject";
        public const string Archive = Default + ".Archive";
        public const string Restore = Default + ".Restore";
        public const string Export = Default + ".Export";
        public const string Import = Default + ".Import";
        public const string ManagePermissions = Default + ".ManagePermissions";
    }

    public static class Modules
    {
        public const string Default = GroupName + ".Modules";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
        public const string Assign = Default + ".Assign";
        public const string Approve = Default + ".Approve";
        public const string Reject = Default + ".Reject";
        public const string Archive = Default + ".Archive";
        public const string Restore = Default + ".Restore";
        public const string Export = Default + ".Export";
        public const string Import = Default + ".Import";
        public const string ManagePermissions = Default + ".ManagePermissions";
    }

    public static class WorkItems
    {
        public const string Default = GroupName + ".WorkItems";
        public const string Create = Default + ".Create";
        public const string Update = Default + ".Update";
        public const string Delete = Default + ".Delete";
        public const string Assign = Default + ".Assign";
        public const string Approve = Default + ".Approve";
        public const string Reject = Default + ".Reject";
        public const string Archive = Default + ".Archive";
        public const string Restore = Default + ".Restore";
        public const string Export = Default + ".Export";
        public const string Import = Default + ".Import";
        public const string ManagePermissions = Default + ".ManagePermissions";

        // Workflow-move permissions.
        public const string Move = Default + ".Move";
        public const string MoveToInProgress = Default + ".MoveToInProgress";
        public const string MoveToReview = Default + ".MoveToReview";
        public const string MoveToTesting = Default + ".MoveToTesting";
        public const string MoveToDone = Default + ".MoveToDone";
        public const string MoveToReleased = Default + ".MoveToReleased";
    }
}
