using System;
using DevTracker.Common;
using DevTracker.Enums;
using Volo.Abp;

namespace DevTracker.Hierarchy;

/// <summary>
/// A module/component inside a <see cref="Process"/> of a <see cref="Project"/>.
/// Work items are grouped under modules. Ordered via <see cref="Order"/>.
/// </summary>
public class Module : DevTrackerAggregateRoot
{
    /// <summary>Owning project id.</summary>
    public virtual Guid ProjectId { get; protected set; }

    /// <summary>Owning process id.</summary>
    public virtual Guid ProcessId { get; protected set; }

    /// <summary>Lifecycle status of the module.</summary>
    public virtual ContainerStatus Status { get; protected set; }

    /// <summary>Display order among sibling modules.</summary>
    public virtual int Order { get; protected set; }

    public virtual DateTime? StartDate { get; protected set; }

    public virtual DateTime? DueDate { get; protected set; }

    public virtual DateTime? CompletedDate { get; protected set; }

    protected Module()
    {
    }

    public Module(
        Guid id,
        Guid projectId,
        Guid processId,
        string title,
        int order = 0,
        ContainerStatus status = ContainerStatus.Planning)
        : base(id)
    {
        ProjectId = projectId;
        ProcessId = processId;
        SetTitle(title);
        Order = order;
        Status = status;
    }

    public void SetTitle(string title)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
    }
}
