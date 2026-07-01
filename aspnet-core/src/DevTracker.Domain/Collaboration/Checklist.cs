using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;
using DevTracker.Common;
using Volo.Abp;

namespace DevTracker.Collaboration;

/// <summary>
/// A named checklist attached to a work item, holding an ordered set of
/// completable <see cref="ChecklistItem"/>s (e.g. a definition-of-done list).
/// Reuses the inherited <see cref="DevTrackerAggregateRoot.Title"/> as its title.
/// </summary>
public class Checklist : DevTrackerAggregateRoot
{
    /// <summary>The work item this checklist belongs to.</summary>
    public virtual Guid WorkItemId { get; protected set; }

    /// <summary>The checklist items, ordered by <see cref="ChecklistItem.Order"/>.</summary>
    public virtual ICollection<ChecklistItem> Items { get; protected set; }

    protected Checklist()
    {
        Items = new Collection<ChecklistItem>();
    }

    public Checklist(Guid id, Guid workItemId, string title)
        : base(id)
    {
        WorkItemId = workItemId;
        Items = new Collection<ChecklistItem>();
        SetTitle(title);
    }

    /// <summary>Renames the checklist, enforcing the shared length limit.</summary>
    public virtual Checklist SetTitle(string title)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
        return this;
    }

    /// <summary>Appends a new item at the end of the list.</summary>
    public virtual ChecklistItem AddItem(Guid itemId, string text)
    {
        var order = Items.Count == 0 ? 0 : Items.Max(i => i.Order) + 1;
        var item = new ChecklistItem(itemId, Id, text, order);
        Items.Add(item);
        return item;
    }

    /// <summary>Toggles or explicitly sets an item's done state.</summary>
    public virtual void ToggleItem(Guid itemId, bool? isDone = null)
    {
        var item = GetItem(itemId);
        if (isDone.HasValue)
        {
            item.SetDone(isDone.Value);
        }
        else
        {
            item.SetDone(!item.IsDone);
        }
    }

    /// <summary>Updates an item's text.</summary>
    public virtual void UpdateItemText(Guid itemId, string text)
    {
        GetItem(itemId).SetText(text);
    }

    /// <summary>Removes an item from the checklist.</summary>
    public virtual void RemoveItem(Guid itemId)
    {
        var item = GetItem(itemId);
        Items.Remove(item);
    }

    /// <summary>
    /// Reorders the items to match the supplied id sequence. Every current item id
    /// must appear exactly once.
    /// </summary>
    public virtual void Reorder(IReadOnlyList<Guid> orderedItemIds)
    {
        Check.NotNull(orderedItemIds, nameof(orderedItemIds));

        if (orderedItemIds.Count != Items.Count ||
            orderedItemIds.Distinct().Count() != Items.Count ||
            orderedItemIds.Any(id => Items.All(i => i.Id != id)))
        {
            throw new ArgumentException(
                "The supplied order must contain every checklist item exactly once.",
                nameof(orderedItemIds));
        }

        for (var index = 0; index < orderedItemIds.Count; index++)
        {
            GetItem(orderedItemIds[index]).SetOrder(index);
        }
    }

    private ChecklistItem GetItem(Guid itemId)
    {
        var item = Items.FirstOrDefault(i => i.Id == itemId);
        if (item == null)
        {
            throw new ArgumentException($"Checklist item '{itemId}' does not belong to this checklist.", nameof(itemId));
        }

        return item;
    }
}
