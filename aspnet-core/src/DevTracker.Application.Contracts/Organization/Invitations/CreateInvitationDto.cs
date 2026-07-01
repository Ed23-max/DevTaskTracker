using System;
using System.ComponentModel.DataAnnotations;

namespace DevTracker.Organization.Invitations;

public class CreateInvitationDto
{
    [Required]
    [EmailAddress]
    [StringLength(DevTrackerFieldLengths.ShortTextMax)]
    public string Email { get; set; } = string.Empty;

    public Guid? ProjectId { get; set; }

    public Guid? TeamId { get; set; }

    public Guid? InvitedUserId { get; set; }

    /// <summary>Number of days the invitation stays valid. Defaults to 7 when not supplied.</summary>
    [Range(1, 365)]
    public int? ValidForDays { get; set; }
}
