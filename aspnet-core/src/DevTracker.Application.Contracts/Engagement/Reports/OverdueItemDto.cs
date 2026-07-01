using System;
using DevTracker.Enums;

namespace DevTracker.Engagement.Reports;

/// <summary>A single work item whose due date has passed and which is not yet Done/Released.</summary>
public class OverdueItemDto
{
    public Guid WorkItemId { get; set; }

    public Guid ProjectId { get; set; }

    public Guid? AssigneeId { get; set; }

    public WorkItemStatus Status { get; set; }

    public WorkItemPriority Priority { get; set; }

    public DateTime DueDate { get; set; }

    /// <summary>Whole days the item is past its due date (relative to now).</summary>
    public int DaysOverdue { get; set; }
}
