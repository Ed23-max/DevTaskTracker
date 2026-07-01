namespace DevTracker.Settings;

public static class DevTrackerSettings
{
    private const string Prefix = "DevTracker";

    /// <summary>
    /// Progress roll-up settings. Progress is two-sided (developed vs verified) and rolls up
    /// subtask → task → module → process → project. The partial-credit weight controls how much
    /// a work item that is developer-complete but not yet QA-verified contributes to the blended
    /// "credited" progress figure.
    /// </summary>
    public static class Progress
    {
        private const string GroupPrefix = Prefix + ".Progress";

        /// <summary>
        /// The fraction (0..1) of credit a work item earns when it is DeveloperComplete but not yet
        /// QaVerified. Default 0.5 (dev-done-but-not-QA'd counts ~50%). QaVerified always counts 100%;
        /// not-yet-developed counts 0%.
        /// </summary>
        public const string DeveloperCompleteWeight = GroupPrefix + ".DeveloperCompleteWeight";
    }
}
