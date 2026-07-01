using System;
using DevTracker.Common;
using Volo.Abp;

namespace DevTracker.Collaboration;

/// <summary>
/// A colored, project-scoped label that can be applied to work items through the
/// <see cref="WorkItemLabel"/> link entity.
/// </summary>
public class Label : DevTrackerAggregateRoot
{
    /// <summary>The project this label belongs to.</summary>
    public virtual Guid ProjectId { get; protected set; }

    /// <summary>Display name of the label.</summary>
    public virtual string Name { get; protected set; } = string.Empty;

    /// <summary>Hex/CSS color used to render the label.</summary>
    public virtual string Color { get; protected set; } = string.Empty;

    protected Label()
    {
    }

    public Label(Guid id, Guid projectId, string name, string color)
        : base(id)
    {
        ProjectId = projectId;
        SetName(name);
        SetColor(color);
    }

    public virtual Label SetName(string name)
    {
        Name = Check.NotNullOrWhiteSpace(name, nameof(name), DevTrackerFieldLengths.NameMax);
        return this;
    }

    public virtual Label SetColor(string color)
    {
        Color = Check.NotNullOrWhiteSpace(color, nameof(color), DevTrackerFieldLengths.ColorMax);
        return this;
    }
}
