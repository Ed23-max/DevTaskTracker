using System;
using DevTracker.Common;
using DevTracker.Enums;
using Volo.Abp;

namespace DevTracker.Hierarchy;

/// <summary>
/// Top-level container of the DevTracker hierarchy. A workspace groups the companies,
/// projects and everything below them for a single tenant/organisation.
/// </summary>
public class Workspace : DevTrackerAggregateRoot
{
    /// <summary>Lifecycle status of the workspace.</summary>
    public virtual ContainerStatus Status { get; protected set; }

    /// <summary>URL-friendly unique identifier for the workspace.</summary>
    public virtual string Slug { get; protected set; } = string.Empty;

    /// <summary>Optional display colour (hex or token).</summary>
    public virtual string? Color { get; protected set; }

    public virtual DateTime? StartDate { get; protected set; }

    public virtual DateTime? DueDate { get; protected set; }

    public virtual DateTime? CompletedDate { get; protected set; }

    protected Workspace()
    {
    }

    public Workspace(
        Guid id,
        string title,
        string slug,
        ContainerStatus status = ContainerStatus.Planning,
        string? color = null)
        : base(id)
    {
        SetTitle(title);
        Slug = Check.NotNullOrWhiteSpace(slug, nameof(slug), DevTrackerFieldLengths.SlugMax);
        Status = status;
        Color = color;
    }

    public void SetTitle(string title)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
    }
}
