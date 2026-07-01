using System;
using System.Collections.Generic;

namespace DevTracker.Engagement.Reports;

/// <summary>Overall progress for a project: total work item count, per-status counts and % done.</summary>
public class ProjectProgressDto
{
    public Guid ProjectId { get; set; }

    public int TotalCount { get; set; }

    public int DoneCount { get; set; }

    /// <summary>Percentage of work items that are Done or Released (0..100), rounded to 2 dp.</summary>
    public double PercentDone { get; set; }

    public List<StatusCountDto> StatusCounts { get; set; } = new();
}
