namespace DevTracker.Permissions;

/// <summary>
/// Permission names for the Git bounded context (commit/push activity captured via
/// webhook). Follows the ABP convention used across DevTracker: the "view" permission
/// is the resource root itself (VALUE has no ".Default" suffix), exposed through the
/// <see cref="Commits.Default"/> C# const; ".Manage" is the write/admin child.
/// </summary>
public static class GitPermissions
{
    public const string GroupName = "DevTracker.Git";

    public static class Commits
    {
        /// <summary>View permission. VALUE = "DevTracker.Git.Commits" (no ".Default" suffix).</summary>
        public const string Default = GroupName + ".Commits";

        /// <summary>Manage permission. VALUE = "DevTracker.Git.Commits.Manage".</summary>
        public const string Manage = Default + ".Manage";
    }
}
