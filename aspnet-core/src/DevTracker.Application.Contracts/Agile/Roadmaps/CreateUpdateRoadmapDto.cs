using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace DevTracker.Agile.Roadmaps;

public class CreateUpdateRoadmapItemDto
{
    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    [Required]
    public DateTime StartDate { get; set; }

    [Required]
    public DateTime EndDate { get; set; }

    public Guid? WorkItemId { get; set; }

    public int Lane { get; set; }
}

public class CreateUpdateRoadmapDto
{
    [Required]
    public Guid ProjectId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? Description { get; set; }

    public Guid? OwnerId { get; set; }

    public List<CreateUpdateRoadmapItemDto> Items { get; set; } = new();
}
