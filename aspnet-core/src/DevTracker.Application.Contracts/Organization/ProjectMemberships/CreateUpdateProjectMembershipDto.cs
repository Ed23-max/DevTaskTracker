using System;
using System.ComponentModel.DataAnnotations;

namespace DevTracker.Organization.ProjectMemberships;

public class CreateUpdateProjectMembershipDto
{
    [Required]
    public Guid ProjectId { get; set; }

    [Required]
    public Guid UserId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string ProjectRole { get; set; } = string.Empty;
}
