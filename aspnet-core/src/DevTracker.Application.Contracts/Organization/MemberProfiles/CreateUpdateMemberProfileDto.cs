using System;
using System.ComponentModel.DataAnnotations;
using DevTracker.Enums;

namespace DevTracker.Organization.MemberProfiles;

public class CreateUpdateMemberProfileDto
{
    [Required]
    public Guid UserId { get; set; }

    [StringLength(DevTrackerFieldLengths.ShortTextMax)]
    public string? Headline { get; set; }

    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string? TimeZone { get; set; }

    [Range(0, 168)]
    public decimal WeeklyCapacityHours { get; set; }

    public AvailabilityStatus Availability { get; set; } = AvailabilityStatus.Available;
}
