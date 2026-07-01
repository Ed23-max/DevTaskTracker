using System;
using DevTracker.Common;
using DevTracker.Enums;
using Volo.Abp;

namespace DevTracker.Agile;

/// <summary>
/// A project milestone with an optional due date and a reached/missed status.
/// </summary>
public class Milestone : DevTrackerAggregateRoot
{
    /// <summary>The project this milestone belongs to (cross-aggregate reference by id).</summary>
    public virtual Guid ProjectId { get; protected set; }

    /// <summary>When the milestone is due to be reached.</summary>
    public virtual DateTime? DueDate { get; protected set; }

    /// <summary>Whether the milestone is still open, was reached, or was missed.</summary>
    public virtual MilestoneStatus Status { get; protected set; }

    protected Milestone()
    {
    }

    public Milestone(
        Guid id,
        Guid projectId,
        string title,
        DateTime? dueDate = null,
        MilestoneStatus status = MilestoneStatus.Open)
        : base(id)
    {
        ProjectId = projectId;
        SetDetails(title, dueDate, status);
    }

    public Milestone SetDetails(string title, DateTime? dueDate, MilestoneStatus status)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
        DueDate = dueDate;
        Status = status;
        return this;
    }
}
