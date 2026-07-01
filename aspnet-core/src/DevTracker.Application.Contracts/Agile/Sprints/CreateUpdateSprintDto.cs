using System;
using System.ComponentModel.DataAnnotations;

namespace DevTracker.Agile.Sprints;

public class CreateUpdateSprintDto
{
    [Required]
    public Guid ProjectId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? Description { get; set; }

    public Guid? OwnerId { get; set; }

    public DateTime? StartDate { get; set; }

    public DateTime? EndDate { get; set; }

    [StringLength(DevTrackerFieldLengths.ShortTextMax)]
    public string? Goal { get; set; }

    [Range(0, double.MaxValue)]
    public decimal? CommittedPoints { get; set; }

    public int Order { get; set; }
}
