using DevTracker.Enums;

namespace DevTracker.Engagement.Reports;

/// <summary>Number of work items in a single workflow status.</summary>
public class StatusCountDto
{
    public WorkItemStatus Status { get; set; }

    public int Count { get; set; }
}
