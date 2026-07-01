using System;
using System.ComponentModel.DataAnnotations;
using DevTracker.Enums;

namespace DevTracker.Agile.Milestones;

public class CreateUpdateMilestoneDto
{
    [Required]
    public Guid ProjectId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? Description { get; set; }

    public Guid? OwnerId { get; set; }

    public DateTime? DueDate { get; set; }

    [Required]
    public MilestoneStatus Status { get; set; }
}
