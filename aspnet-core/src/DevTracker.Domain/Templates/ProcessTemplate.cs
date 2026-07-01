using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using DevTracker.Common;
using DevTracker.Enums;
using Volo.Abp;

namespace DevTracker.Templates;

/// <summary>
/// A reusable snapshot of a <see cref="DevTracker.Hierarchy.Process"/> together with its
/// full task/subtask breakdown (meeting.md "Reusability"). A template is captured once from
/// an existing process and can be instantiated onto any number of projects, deep-copying the
/// structure while resetting all per-instance state (status/assignee/dates).
///
/// The breakdown is stored as a tree of <see cref="ProcessTemplateItem"/> where the
/// <b>root items</b> (<c>ParentItemId == null</c>) represent the process's <b>modules</b> and
/// every descendant represents a <b>work item</b> (task → subtask). This lets
/// <c>InstantiateAsync</c> rebuild Process → Module → WorkItem faithfully from the flat tree.
/// </summary>
public class ProcessTemplate : DevTrackerAggregateRoot
{
    /// <summary>Human-readable template name.</summary>
    public virtual string Name { get; protected set; } = string.Empty;

    /// <summary>The project the template was captured from, if any (provenance only).</summary>
    public virtual Guid? SourceProjectId { get; protected set; }

    /// <summary>The captured breakdown tree, ordered by <see cref="ProcessTemplateItem.Order"/>.</summary>
    public virtual ICollection<ProcessTemplateItem> Items { get; protected set; }

    protected ProcessTemplate()
    {
        Items = new Collection<ProcessTemplateItem>();
    }

    public ProcessTemplate(Guid id, string name, string? description = null, Guid? sourceProjectId = null)
        : base(id)
    {
        Items = new Collection<ProcessTemplateItem>();
        SetName(name);
        Description = description;
        SourceProjectId = sourceProjectId;
    }

    public virtual ProcessTemplate SetName(string name)
    {
        Name = Check.NotNullOrWhiteSpace(name, nameof(name), DevTrackerFieldLengths.TitleMax);
        // Keep the inherited Title in sync so generic (Title-based) features render the template.
        Title = Name;
        return this;
    }

    /// <summary>
    /// Appends an item to the breakdown tree. Pass <paramref name="parentItemId"/> = null to
    /// add a module-level (root) item; pass an existing item's id to nest a task/subtask under it.
    /// </summary>
    public virtual ProcessTemplateItem AddItem(
        Guid id,
        string title,
        WorkItemType type,
        int order,
        Guid? parentItemId,
        decimal? storyPoints,
        int? estimateMinutes)
    {
        var item = new ProcessTemplateItem(id, Id, title, type, order, parentItemId, storyPoints, estimateMinutes);
        Items.Add(item);
        return item;
    }
}
