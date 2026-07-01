namespace DevTracker.Permissions;

/// <summary>
/// Permission name constants for the Walkthroughs feature (weekly per-builder review sessions).
/// Following the ABP convention used across DevTracker, the "view" permission (<see cref="Default"/>)
/// is the resource ROOT with no <c>.Default</c> suffix.
/// </summary>
public static class WalkthroughPermissions
{
    public const string GroupName = "DevTracker.Walkthroughs";

    /// <summary>View walkthroughs and their notes. Value: <c>DevTracker.Walkthroughs</c>.</summary>
    public const string Default = GroupName;

    /// <summary>Schedule a new walkthrough. Value: <c>DevTracker.Walkthroughs.Create</c>.</summary>
    public const string Create = GroupName + ".Create";

    /// <summary>Update an existing walkthrough's schedule/target. Value: <c>DevTracker.Walkthroughs.Update</c>.</summary>
    public const string Update = GroupName + ".Update";

    /// <summary>Delete a walkthrough. Value: <c>DevTracker.Walkthroughs.Delete</c>.</summary>
    public const string Delete = GroupName + ".Delete";

    /// <summary>Record session notes/outcomes against a walkthrough. Value: <c>DevTracker.Walkthroughs.RecordNotes</c>.</summary>
    public const string RecordNotes = GroupName + ".RecordNotes";
}
