using System;
using DevTracker.Common;
using DevTracker.Enums;

namespace DevTracker.Engagement;

/// <summary>
/// An in-app notification targeted at a single user. Created by other features (mentions,
/// assignments, workflow transitions, sprint events, reminders) and consumed via the
/// notification centre. Cross-aggregate references (target user, deep link) are by value only.
/// The headline reuses the shared <c>Title</c> from <see cref="DevTrackerAggregateRoot"/>.
/// </summary>
public class Notification : DevTrackerAggregateRoot
{
    /// <summary>Recipient of the notification. Cross-aggregate reference by id only.</summary>
    public virtual Guid UserId { get; protected set; }

    /// <summary>Optional longer body text.</summary>
    public virtual string? Text { get; protected set; }

    /// <summary>The kind of event that produced this notification.</summary>
    public virtual NotificationType Type { get; protected set; }

    /// <summary>Whether the recipient has read/acknowledged the notification.</summary>
    public virtual bool IsRead { get; protected set; }

    /// <summary>Optional deep link (relative or absolute URL) to the related entity.</summary>
    public virtual string? Link { get; protected set; }

    protected Notification()
    {
    }

    public Notification(
        Guid id,
        Guid userId,
        string title,
        NotificationType type,
        string? text = null,
        string? link = null)
        : base(id)
    {
        UserId = userId;
        Title = title;
        Type = type;
        Text = text;
        Link = link;
        IsRead = false;
    }

    /// <summary>Marks the notification as read. Idempotent.</summary>
    public void MarkRead()
    {
        IsRead = true;
    }
}
