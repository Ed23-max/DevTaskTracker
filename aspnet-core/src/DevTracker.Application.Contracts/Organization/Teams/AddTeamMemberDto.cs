using System;
using System.ComponentModel.DataAnnotations;

namespace DevTracker.Organization.Teams;

public class AddTeamMemberDto
{
    [Required]
    public Guid UserId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string RoleInTeam { get; set; } = string.Empty;
}
