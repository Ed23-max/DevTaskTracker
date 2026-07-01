using System;
using Volo.Abp.Domain.Entities;

namespace DevTracker.Collaboration;

/// <summary>
/// Link entity applying a <see cref="Label"/> to a work item. Composite key
/// (WorkItemId, LabelId) guarantees a label is applied at most once per work item.
/// </summary>
public class WorkItemLabel : Entity
{
    /// <summary>The labelled work item.</summary>
    public virtual Guid WorkItemId { get; protected set; }

    /// <summary>The applied label.</summary>
    public virtual Guid LabelId { get; protected set; }

    protected WorkItemLabel()
    {
    }

    public WorkItemLabel(Guid workItemId, Guid labelId)
    {
        WorkItemId = workItemId;
        LabelId = labelId;
    }

    public override object[] GetKeys()
    {
        return new object[] { WorkItemId, LabelId };
    }
}
