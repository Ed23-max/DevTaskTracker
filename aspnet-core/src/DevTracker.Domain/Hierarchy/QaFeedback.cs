using System;
using DevTracker.Common;
using Volo.Abp;

namespace DevTracker.Hierarchy;

/// <summary>
/// A first-class QA rejection / bug-bounce feedback record attached to a work item.
/// Created when QA rejects an item (InQa → InDevelopment); carries the reviewer's note,
/// author and timestamp so the developer sees exactly why it bounced — not lost in a comment.
/// </summary>
public class QaFeedback : DevTrackerAggregateRoot
{
    public virtual Guid WorkItemId { get; protected set; }

    /// <summary>The reviewer (QA) who raised the feedback.</summary>
    public virtual Guid AuthorId { get; protected set; }

    /// <summary>The rejection note / bug description.</summary>
    public virtual string Text { get; protected set; } = string.Empty;

    /// <summary>Set true once the developer re-submits the item for testing.</summary>
    public virtual bool Resolved { get; protected set; }

    protected QaFeedback()
    {
    }

    public QaFeedback(Guid id, Guid workItemId, Guid authorId, string text)
        : base(id)
    {
        WorkItemId = workItemId;
        AuthorId = authorId;
        Text = Check.NotNullOrWhiteSpace(text, nameof(text), DevTrackerFieldLengths.CommentMax);
        Title = "QA feedback";
    }

    public void MarkResolved() => Resolved = true;
}
