using System;
using DevTracker.Enums;
using Volo.Abp;
using Volo.Abp.Domain.Entities;

namespace DevTracker.Templates;

/// <summary>
/// A single node in a <see cref="ProcessTemplate"/>'s breakdown tree. A node with a null
/// <see cref="ParentItemId"/> represents a <b>module</b>; a node with a parent represents a
/// <b>work item</b> (task/subtask) beneath that module or beneath another work item. Only the
/// structural, reusable facets are captured — nothing instance-specific (no status, assignee,
/// or dates) so the template stays clean for reuse.
/// </summary>
public class ProcessTemplateItem : Entity<Guid>
{
    /// <summary>Owning template.</summary>
    public virtual Guid TemplateId { get; protected set; }

    /// <summary>Parent node id, or null when this node is a module (root).</summary>
    public virtual Guid? ParentItemId { get; protected set; }

    /// <summary>Node title (module title or work-item title).</summary>
    public virtual string Title { get; protected set; } = string.Empty;

    /// <summary>The captured work-item type (meaningful for work-item nodes).</summary>
    public virtual WorkItemType Type { get; protected set; }

    /// <summary>Display order among siblings.</summary>
    public virtual int Order { get; protected set; }

    /// <summary>Preserved story-point estimate, if any.</summary>
    public virtual decimal? StoryPoints { get; protected set; }

    /// <summary>Preserved estimate (minutes) — the agreed estimate when available.</summary>
    public virtual int? EstimateMinutes { get; protected set; }

    protected ProcessTemplateItem()
    {
    }

    public ProcessTemplateItem(
        Guid id,
        Guid templateId,
        string title,
        WorkItemType type,
        int order,
        Guid? parentItemId = null,
        decimal? storyPoints = null,
        int? estimateMinutes = null)
        : base(id)
    {
        TemplateId = templateId;
        ParentItemId = parentItemId;
        Type = type;
        Order = order;
        StoryPoints = storyPoints;
        EstimateMinutes = estimateMinutes;
        SetTitle(title);
    }

    public virtual ProcessTemplateItem SetTitle(string title)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
        return this;
    }
}
