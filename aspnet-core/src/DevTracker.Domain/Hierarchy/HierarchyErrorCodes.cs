namespace DevTracker.Hierarchy;

/// <summary>
/// Business error codes raised by the Hierarchy bounded context. These are used as
/// the <c>code</c> argument of <see cref="Volo.Abp.BusinessException"/> so the API can
/// surface stable, localizable error identifiers to clients.
/// </summary>
public static class HierarchyErrorCodes
{
    /// <summary>A work item was moved between statuses in a way the workflow forbids.</summary>
    public const string InvalidWorkItemStatusTransition = "DevTracker:Hierarchy:001";

    /// <summary>A required title was null, empty or whitespace.</summary>
    public const string TitleRequired = "DevTracker:Hierarchy:002";

    /// <summary>A numeric estimate was negative.</summary>
    public const string EstimateMustBeNonNegative = "DevTracker:Hierarchy:003";

    /// <summary>QA rejection (bug bounce-back) was attempted without a feedback note.</summary>
    public const string QaRejectionRequiresFeedback = "DevTracker:Hierarchy:004";

    /// <summary>A project key was reused within the same workspace.</summary>
    public const string DuplicateProjectKey = "DevTracker:Hierarchy:005";

    /// <summary>A workspace slug was reused.</summary>
    public const string DuplicateWorkspaceSlug = "DevTracker:Hierarchy:006";
}
