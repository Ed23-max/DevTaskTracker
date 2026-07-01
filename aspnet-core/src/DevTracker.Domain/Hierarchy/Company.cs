using System;
using DevTracker.Common;
using DevTracker.Enums;
using Volo.Abp;

namespace DevTracker.Hierarchy;

/// <summary>
/// A company/client that lives inside a <see cref="Workspace"/> and owns projects.
/// References its parent workspace by id only (cross-aggregate boundary).
/// </summary>
public class Company : DevTrackerAggregateRoot
{
    /// <summary>Owning workspace id.</summary>
    public virtual Guid WorkspaceId { get; protected set; }

    /// <summary>Lifecycle status of the company.</summary>
    public virtual ContainerStatus Status { get; protected set; }

    /// <summary>Optional industry / sector label.</summary>
    public virtual string? Industry { get; protected set; }

    public virtual DateTime? StartDate { get; protected set; }

    public virtual DateTime? DueDate { get; protected set; }

    public virtual DateTime? CompletedDate { get; protected set; }

    protected Company()
    {
    }

    public Company(
        Guid id,
        Guid workspaceId,
        string title,
        ContainerStatus status = ContainerStatus.Planning,
        string? industry = null)
        : base(id)
    {
        WorkspaceId = workspaceId;
        SetTitle(title);
        Status = status;
        Industry = industry;
    }

    public void SetTitle(string title)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
    }
}
