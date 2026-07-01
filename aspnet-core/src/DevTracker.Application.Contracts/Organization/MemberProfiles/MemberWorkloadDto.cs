using System;
using DevTracker.Enums;

namespace DevTracker.Organization.MemberProfiles;

/// <summary>
/// A member's capacity versus current assignment load, for planning.
/// </summary>
public class MemberWorkloadDto
{
    public Guid UserId { get; set; }

    public decimal WeeklyCapacityHours { get; set; }

    public AvailabilityStatus Availability { get; set; }

    /// <summary>Number of projects the user is currently assigned to.</summary>
    public int AssignedProjectCount { get; set; }
}
