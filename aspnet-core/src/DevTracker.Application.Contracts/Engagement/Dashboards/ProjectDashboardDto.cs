using System;
using System.Collections.Generic;
using DevTracker.Engagement.Reports;

namespace DevTracker.Engagement.Dashboards;

/// <summary>
/// Aggregated dashboard read model for a single project, composed from the underlying
/// report aggregates (progress, workload, overdue and blocked counts).
/// </summary>
public class ProjectDashboardDto
{
    public Guid ProjectId { get; set; }

    public int TotalCount { get; set; }

    public int DoneCount { get; set; }

    public double PercentDone { get; set; }

    public int OverdueCount { get; set; }

    public int BlockedCount { get; set; }

    public List<StatusCountDto> StatusCounts { get; set; } = new();

    public List<WorkloadItemDto> Workload { get; set; } = new();
}
