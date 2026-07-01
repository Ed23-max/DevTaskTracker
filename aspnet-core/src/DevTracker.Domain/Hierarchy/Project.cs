using System;
using DevTracker.Common;
using DevTracker.Enums;
using Volo.Abp;

namespace DevTracker.Hierarchy;

/// <summary>
/// A project within a <see cref="Workspace"/>. Carries a short uppercase
/// <see cref="Key"/> (e.g. "DEV") that is unique per workspace and is used to
/// prefix work-item external codes.
/// </summary>
public class Project : DevTrackerAggregateRoot
{
    /// <summary>Owning workspace id.</summary>
    public virtual Guid WorkspaceId { get; protected set; }

    /// <summary>Lifecycle status of the project.</summary>
    public virtual ContainerStatus Status { get; protected set; }

    /// <summary>Short uppercase code, unique per workspace.</summary>
    public virtual string Key { get; protected set; } = string.Empty;

    /// <summary>Optional display colour (hex or token).</summary>
    public virtual string? Color { get; protected set; }

    public virtual DateTime? StartDate { get; protected set; }

    public virtual DateTime? DueDate { get; protected set; }

    public virtual DateTime? CompletedDate { get; protected set; }

    /// <summary>Timestamp of the last recorded deployment (record-only, for delivery visibility).</summary>
    public virtual DateTime? LastDeployedAt { get; protected set; }

    protected Project()
    {
    }

    public Project(
        Guid id,
        Guid workspaceId,
        string title,
        string key,
        ContainerStatus status = ContainerStatus.Planning,
        string? color = null)
        : base(id)
    {
        WorkspaceId = workspaceId;
        SetTitle(title);
        SetKey(key);
        Status = status;
        Color = color;
    }

    public void SetTitle(string title)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
    }

    /// <summary>Normalises the key to a trimmed, uppercase short code.</summary>
    public void SetKey(string key)
    {
        Check.NotNullOrWhiteSpace(key, nameof(key), DevTrackerFieldLengths.CodeMax);
        Key = key.Trim().ToUpperInvariant();
    }

    /// <summary>Records a deployment at the given time (surfaces "last deployed").</summary>
    public void RecordDeploy(DateTime when) => LastDeployedAt = when;
}
