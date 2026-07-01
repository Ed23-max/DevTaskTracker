namespace DevTracker.Enums;

/// <summary>
/// Lifecycle of an <c>Invitation</c> to join a project or team.
/// Transitions are guarded by the aggregate: only <see cref="Pending"/> invitations
/// may be accepted, declined, revoked or expired.
/// </summary>
public enum InvitationStatus : byte
{
    Pending = 0,
    Accepted = 1,
    Declined = 2,
    Expired = 3,
    Revoked = 4
}

/// <summary>
/// A member's current availability, used for capacity/workload planning.
/// </summary>
public enum AvailabilityStatus : byte
{
    Available = 0,
    Busy = 1,
    OnLeave = 2,
    Unavailable = 3
}
