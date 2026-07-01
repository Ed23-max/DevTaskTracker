using System;
using System.Collections.Generic;

namespace DevTracker.Engagement.Reports;

/// <summary>Full breakdown of a project's work items by workflow status.</summary>
public class StatusBreakdownDto
{
    public Guid ProjectId { get; set; }

    public int TotalCount { get; set; }

    public List<StatusCountDto> StatusCounts { get; set; } = new();
}
