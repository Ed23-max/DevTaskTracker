using System;
using DevTracker.Common;
using DevTracker.Enums;

namespace DevTracker.Collaboration;

/// <summary>
/// A typed relationship between two work items (e.g. Blocks, DependsOn, Duplicates).
/// Self-links and duplicate (source, target, type) tuples are rejected — enforced
/// both in the application service and by a unique index.
/// </summary>
public class WorkItemLink : DevTrackerAggregateRoot
{
    /// <summary>The originating work item.</summary>
    public virtual Guid SourceWorkItemId { get; protected set; }

    /// <summary>The target work item.</summary>
    public virtual Guid TargetWorkItemId { get; protected set; }

    /// <summary>The nature of the relationship.</summary>
    public virtual WorkItemLinkType Type { get; protected set; }

    protected WorkItemLink()
    {
    }

    public WorkItemLink(Guid id, Guid sourceWorkItemId, Guid targetWorkItemId, WorkItemLinkType type)
        : base(id)
    {
        if (sourceWorkItemId == targetWorkItemId)
        {
            throw new ArgumentException("A work item cannot be linked to itself.", nameof(targetWorkItemId));
        }

        SourceWorkItemId = sourceWorkItemId;
        TargetWorkItemId = targetWorkItemId;
        Type = type;
    }
}
