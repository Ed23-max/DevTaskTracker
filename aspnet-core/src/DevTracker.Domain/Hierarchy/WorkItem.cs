using System;
using DevTracker.Common;
using DevTracker.Enums;
using DevTracker.Hierarchy.Events;
using Volo.Abp;

namespace DevTracker.Hierarchy;

/// <summary>
/// The unified issue/work-item aggregate. A single shape covers every
/// <see cref="WorkItemType"/> (Epic, Feature, Task, Subtask, Bug, ChangeRequest,
/// TechnicalDebt, Spike, Documentation) and supports self-nesting through
/// <see cref="ParentWorkItemId"/>. All cross-aggregate references are ids only.
/// </summary>
public class WorkItem : DevTrackerAggregateRoot
{
    /// <summary>Owning project id.</summary>
    public virtual Guid ProjectId { get; protected set; }

    /// <summary>Owning module id.</summary>
    public virtual Guid ModuleId { get; protected set; }

    /// <summary>Optional parent work-item id (self reference for sub-items).</summary>
    public virtual Guid? ParentWorkItemId { get; protected set; }

    /// <summary>The kind of work item.</summary>
    public virtual WorkItemType Type { get; protected set; }

    /// <summary>Current workflow status.</summary>
    public virtual WorkItemStatus Status { get; protected set; }

    /// <summary>Priority.</summary>
    public virtual WorkItemPriority Priority { get; protected set; }

    /// <summary>Severity (primarily for bugs / technical debt).</summary>
    public virtual WorkItemSeverity Severity { get; protected set; }

    public virtual decimal? StoryPoints { get; protected set; }

    public virtual int? OriginalEstimateMinutes { get; protected set; }

    public virtual int? RemainingEstimateMinutes { get; protected set; }

    public virtual int? TimeSpentMinutes { get; protected set; }

    public virtual DateTime? StartDate { get; protected set; }

    public virtual DateTime? DueDate { get; protected set; }

    /// <summary>Assigned user id (cross-aggregate reference).</summary>
    public virtual Guid? AssigneeId { get; protected set; }

    /// <summary>Sprint id this item is scheduled into (cross-aggregate reference).</summary>
    public virtual Guid? SprintId { get; protected set; }

    /// <summary>Release id this item targets (cross-aggregate reference).</summary>
    public virtual Guid? ReleaseId { get; protected set; }

    /// <summary>Milestone id this item targets (cross-aggregate reference).</summary>
    public virtual Guid? MilestoneId { get; protected set; }

    /// <summary>Display/board order among siblings.</summary>
    public virtual int Order { get; protected set; }

    /// <summary>Optional external code (e.g. imported issue key).</summary>
    public virtual string? ExternalCode { get; protected set; }

    /// <summary>Optional acceptance criteria / definition-of-done for this work item.</summary>
    public virtual string? AcceptanceCriteria { get; set; }

    protected WorkItem()
    {
    }

    public WorkItem(
        Guid id,
        Guid projectId,
        Guid moduleId,
        string title,
        WorkItemType type,
        WorkItemPriority priority = WorkItemPriority.Medium,
        WorkItemSeverity severity = WorkItemSeverity.None,
        Guid? parentWorkItemId = null,
        int order = 0)
        : base(id)
    {
        ProjectId = projectId;
        ModuleId = moduleId;
        ParentWorkItemId = parentWorkItemId;
        Type = type;
        Status = WorkItemStatus.Backlog;
        Priority = priority;
        Severity = severity;
        Order = order;
        SetTitle(title);
    }

    public void SetTitle(string title)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
    }

    public void SetPriority(WorkItemPriority priority)
    {
        Priority = priority;
    }

    public void SetSeverity(WorkItemSeverity severity)
    {
        Severity = severity;
    }

    /// <summary>Assigns (or clears when null) the responsible user.</summary>
    public void Assign(Guid? userId)
    {
        AssigneeId = userId;
    }

    /// <summary>Sets the time-tracking estimates. Values, when supplied, must be non-negative.</summary>
    public void SetEstimate(int? originalEstimateMinutes, int? remainingEstimateMinutes, int? timeSpentMinutes)
    {
        GuardNonNegative(originalEstimateMinutes, nameof(originalEstimateMinutes));
        GuardNonNegative(remainingEstimateMinutes, nameof(remainingEstimateMinutes));
        GuardNonNegative(timeSpentMinutes, nameof(timeSpentMinutes));

        OriginalEstimateMinutes = originalEstimateMinutes;
        RemainingEstimateMinutes = remainingEstimateMinutes;
        TimeSpentMinutes = timeSpentMinutes;
    }

    /// <summary>
    /// Moves the work item to <paramref name="target"/> enforcing the workflow order
    /// Backlog → Todo → InProgress → Review → Testing → Done → Released. Only a single
    /// forward/backward step is permitted, plus an unconditional move back to Backlog.
    /// Illegal jumps raise a <see cref="BusinessException"/>. Raises
    /// <see cref="WorkItemStatusChangedEvent"/> when the status actually changes.
    /// </summary>
    public void ChangeStatus(WorkItemStatus target)
    {
        if (target == Status)
        {
            return;
        }

        var isMoveToBacklog = target == WorkItemStatus.Backlog;
        var stepDistance = Math.Abs((int)target - (int)Status);

        if (!isMoveToBacklog && stepDistance != 1)
        {
            throw new BusinessException(HierarchyErrorCodes.InvalidWorkItemStatusTransition)
                .WithData("from", Status.ToString())
                .WithData("to", target.ToString());
        }

        var previous = Status;
        Status = target;

        AddLocalEvent(new WorkItemStatusChangedEvent(Id, ProjectId, previous, target));
    }

    private static void GuardNonNegative(int? value, string paramName)
    {
        if (value.HasValue && value.Value < 0)
        {
            throw new BusinessException(HierarchyErrorCodes.EstimateMustBeNonNegative)
                .WithData("field", paramName);
        }
    }
}
