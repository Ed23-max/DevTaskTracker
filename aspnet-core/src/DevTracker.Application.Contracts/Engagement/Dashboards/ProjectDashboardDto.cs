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

    /// <summary>Two-sided roll-up: % of work developers have completed (their claim), count-based.</summary>
    public double PercentDeveloped { get; set; }

    /// <summary>Two-sided roll-up: % of work QA has verified &amp; validated (the real picture), count-based.</summary>
    public double PercentVerified { get; set; }

    /// <summary>% developed weighted by agreed estimate (else story points, else item count).</summary>
    public double WeightedPercentDeveloped { get; set; }

    /// <summary>% verified &amp; validated weighted by agreed estimate (else story points, else item count).</summary>
    public double WeightedPercentVerified { get; set; }

    /// <summary>Count of leaf items developers report complete.</summary>
    public int DevelopedCount { get; set; }

    /// <summary>Count of leaf items QA has verified.</summary>
    public int VerifiedCount { get; set; }

    public int OverdueCount { get; set; }

    public int BlockedCount { get; set; }

    public List<StatusCountDto> StatusCounts { get; set; } = new();

    public List<WorkloadItemDto> Workload { get; set; } = new();
}
