namespace DevTracker.Permissions;

/// <summary>
/// Permission names for the Hierarchy bounded context (Workspaces → Projects →
/// Processes → Modules → WorkItems). Each level exposes the full action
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

        // Workflow-move permissions (delivery pipeline).
        public const string Move = Default + ".Move";
        public const string MoveToPending = Default + ".MoveToPending";
        public const string MoveToInDevelopment = Default + ".MoveToInDevelopment";
        public const string MoveToReadyForTesting = Default + ".MoveToReadyForTesting";
        public const string MoveToInQa = Default + ".MoveToInQa";
        public const string MoveToQaCertified = Default + ".MoveToQaCertified";
        public const string MoveToPoReview = Default + ".MoveToPoReview";
        public const string MoveToReadyForProduction = Default + ".MoveToReadyForProduction";
        public const string MoveToDone = Default + ".MoveToDone";

        // Two-sided completion + estimate negotiation + client-visibility.
        public const string MarkDeveloperComplete = Default + ".MarkDeveloperComplete";
        public const string QaVerify = Default + ".QaVerify";
        public const string QaReject = Default + ".QaReject";
        public const string PoSignOff = Default + ".PoSignOff";
        public const string ProposeEstimate = Default + ".ProposeEstimate";
        public const string AgreeEstimate = Default + ".AgreeEstimate";
        public const string SetClientVisible = Default + ".SetClientVisible";
    }

    /// <summary>Cross-project visibility: holders see all workspaces/projects/items,
    /// bypassing membership scoping. Granted to oversight roles only.</summary>
    public const string ViewAll = GroupName + ".ViewAll";
}
