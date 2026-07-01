using System;
using DevTracker.Common;
using DevTracker.Enums;
using Volo.Abp;

namespace DevTracker.Hierarchy;

/// <summary>
/// A phase/stage inside a <see cref="Project"/> (e.g. Discovery, Build, Release).
/// Ordered relative to sibling processes via <see cref="Order"/>.
/// </summary>
public class Process : DevTrackerAggregateRoot
{
    /// <summary>Owning project id.</summary>
    public virtual Guid ProjectId { get; protected set; }

    /// <summary>Lifecycle status of the process.</summary>
    public virtual ContainerStatus Status { get; protected set; }

    /// <summary>Display order among sibling processes.</summary>
    public virtual int Order { get; protected set; }

    public virtual DateTime? StartDate { get; protected set; }

    public virtual DateTime? DueDate { get; protected set; }

    public virtual DateTime? CompletedDate { get; protected set; }

    protected Process()
    {
    }

    public Process(
        Guid id,
        Guid projectId,
        string title,
        int order = 0,
        ContainerStatus status = ContainerStatus.Planning)
        : base(id)
    {
        ProjectId = projectId;
        SetTitle(title);
        Order = order;
        Status = status;
    }

    public void SetTitle(string title)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
    }
}
