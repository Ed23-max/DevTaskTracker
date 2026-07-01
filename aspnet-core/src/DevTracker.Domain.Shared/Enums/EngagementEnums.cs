namespace DevTracker.Enums;

/// <summary>
/// Classifies a notification so clients can group, filter and route notifications
/// by the kind of event that produced them.
/// </summary>
public enum NotificationType : byte
{
    /// <summary>Someone mentioned the user (e.g. in a comment).</summary>
    Mention = 0,

    /// <summary>A work item (or other entity) was assigned to the user.</summary>
    Assignment = 1,

    /// <summary>The status/workflow state of a watched item changed.</summary>
    StatusChange = 2,

    /// <summary>A sprint-related event (start, close, scope change).</summary>
    SprintEvent = 3,

    /// <summary>A due date is approaching or has passed.</summary>
    DueDateReminder = 4,

    /// <summary>A new comment was added on a watched item.</summary>
    Comment = 5,

    /// <summary>System-generated / administrative notification.</summary>
    System = 6
}
