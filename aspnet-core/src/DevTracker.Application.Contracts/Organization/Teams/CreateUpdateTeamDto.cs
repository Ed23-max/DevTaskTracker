using System;
using System.ComponentModel.DataAnnotations;

namespace DevTracker.Organization.Teams;

public class CreateUpdateTeamDto
{
    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? Description { get; set; }

    public Guid? DepartmentId { get; set; }
}
