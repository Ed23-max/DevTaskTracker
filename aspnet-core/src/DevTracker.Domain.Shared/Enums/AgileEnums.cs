namespace DevTracker.Enums;

/// <summary>
/// Lifecycle of a Sprint: planned before it starts, active while in progress,
/// completed once the team has closed it out.
/// </summary>
public enum SprintStatus : byte
{
    Planned = 0,
    Active = 1,
    Completed = 2
}

/// <summary>
/// The methodology a board follows.
/// </summary>
public enum BoardType : byte
{
    Kanban = 0,
    Scrum = 1
}

/// <summary>
/// Whether a milestone is still open, has been reached, or was missed.
/// </summary>
public enum MilestoneStatus : byte
{
    Open = 0,
    Reached = 1,
    Missed = 2
}

/// <summary>
/// Delivery status of a release/version.
/// </summary>
public enum ReleaseStatus : byte
{
    Planned = 0,
    InProgress = 1,
    Released = 2,
    Cancelled = 3
}

/// <summary>
/// Health of a goal/OKR relative to its target.
/// </summary>
public enum GoalStatus : byte
{
    OnTrack = 0,
    AtRisk = 1,
    OffTrack = 2,
    Achieved = 3
}
