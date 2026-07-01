using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using DevTracker.Enums;

namespace DevTracker.Agile.Goals;

public class CreateUpdateObjectiveDto
{
    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    [Range(0, 100)]
    public decimal ProgressPercent { get; set; }
}

public class CreateUpdateGoalDto
{
    public Guid? ProjectId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? Description { get; set; }

    public Guid? OwnerId { get; set; }

    [Required]
    public GoalStatus Status { get; set; }

    public DateTime? TargetDate { get; set; }

    public List<CreateUpdateObjectiveDto> Objectives { get; set; } = new();
}
