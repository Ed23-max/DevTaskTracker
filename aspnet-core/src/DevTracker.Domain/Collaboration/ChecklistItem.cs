using System;
using DevTracker.Common;
using Volo.Abp;
using Volo.Abp.Domain.Entities;

namespace DevTracker.Collaboration;

/// <summary>
/// A single completable line inside a <see cref="Checklist"/>.
/// </summary>
public class ChecklistItem : Entity<Guid>
{
    /// <summary>Owning checklist.</summary>
    public virtual Guid ChecklistId { get; protected set; }

    /// <summary>The item text.</summary>
    public virtual string Text { get; protected set; } = string.Empty;

    /// <summary>Whether the item has been completed.</summary>
    public virtual bool IsDone { get; protected set; }

    /// <summary>Zero-based position within the checklist.</summary>
    public virtual int Order { get; protected set; }

    protected ChecklistItem()
    {
    }

    public ChecklistItem(Guid id, Guid checklistId, string text, int order)
        : base(id)
    {
        ChecklistId = checklistId;
        Order = order;
        SetText(text);
    }

    public virtual ChecklistItem SetText(string text)
    {
        Text = Check.NotNullOrWhiteSpace(text, nameof(text), DevTrackerFieldLengths.ShortTextMax);
        return this;
    }

    public virtual ChecklistItem SetDone(bool isDone)
    {
        IsDone = isDone;
        return this;
    }

    public virtual ChecklistItem SetOrder(int order)
    {
        if (order < 0)
        {
            throw new ArgumentException("Order cannot be negative.", nameof(order));
        }

        Order = order;
        return this;
    }
}
