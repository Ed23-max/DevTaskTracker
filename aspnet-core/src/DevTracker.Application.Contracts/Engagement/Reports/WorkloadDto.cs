using System;
using System.Collections.Generic;

namespace DevTracker.Engagement.Reports;

/// <summary>Per-assignee open workload for a project.</summary>
public class WorkloadDto
{
    public Guid ProjectId { get; set; }

    public List<WorkloadItemDto> Items { get; set; } = new();
}

/// <summary>Open work item count and story points for a single assignee.</summary>
public class WorkloadItemDto
{
    /// <summary>Assignee id (null bucket represents unassigned open items).</summary>
    public Guid? AssigneeId { get; set; }

    public int OpenCount { get; set; }

    public decimal OpenStoryPoints { get; set; }
}
