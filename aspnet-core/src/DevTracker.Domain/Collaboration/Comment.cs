using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using System.Linq;
using DevTracker.Common;
using Volo.Abp;

namespace DevTracker.Collaboration;

/// <summary>
/// A comment attached to any DevTracker record via the polymorphic
/// (<see cref="EntityType"/>, <see cref="EntityId"/>) target. Supports threaded
/// replies via <see cref="ParentCommentId"/> and @-mentions of users.
/// </summary>
public class Comment : DevTrackerAggregateRoot
{
    /// <summary>Kind of record this comment targets (see <see cref="DevTrackerEntityTypes"/>).</summary>
    public virtual string EntityType { get; protected set; } = string.Empty;

    /// <summary>Id of the targeted record.</summary>
    public virtual Guid EntityId { get; protected set; }

    /// <summary>The comment body (Markdown allowed).</summary>
    public virtual string Text { get; protected set; } = string.Empty;

    /// <summary>Parent comment id when this is a reply; null for a root comment.</summary>
    public virtual Guid? ParentCommentId { get; protected set; }

    /// <summary>Users mentioned inside this comment.</summary>
    public virtual ICollection<CommentMention> Mentions { get; protected set; }

    protected Comment()
    {
        Mentions = new Collection<CommentMention>();
    }

    public Comment(
        Guid id,
        string entityType,
        Guid entityId,
        string text,
        Guid? parentCommentId = null)
        : base(id)
    {
        EntityType = Check.NotNullOrWhiteSpace(entityType, nameof(entityType), DevTrackerFieldLengths.NameMax);
        EntityId = entityId;
        ParentCommentId = parentCommentId;
        Mentions = new Collection<CommentMention>();
        SetText(text);
    }

    /// <summary>Replaces the comment body, enforcing the shared length limit.</summary>
    public virtual Comment SetText(string text)
    {
        Text = Check.NotNullOrWhiteSpace(text, nameof(text), DevTrackerFieldLengths.CommentMax);
        return this;
    }

    /// <summary>Adds a user mention if the user is not already mentioned.</summary>
    public virtual CommentMention AddMention(Guid mentionedUserId)
    {
        var existing = Mentions.FirstOrDefault(m => m.MentionedUserId == mentionedUserId);
        if (existing != null)
        {
            return existing;
        }

        var mention = new CommentMention(Id, mentionedUserId);
        Mentions.Add(mention);
        return mention;
    }

    /// <summary>Removes a user mention if present.</summary>
    public virtual void RemoveMention(Guid mentionedUserId)
    {
        var mention = Mentions.FirstOrDefault(m => m.MentionedUserId == mentionedUserId);
        if (mention != null)
        {
            Mentions.Remove(mention);
        }
    }

    /// <summary>Replaces the full mention set with the supplied users.</summary>
    public virtual void SetMentions(IEnumerable<Guid> mentionedUserIds)
    {
        Mentions.Clear();
        if (mentionedUserIds == null)
        {
            return;
        }

        foreach (var userId in mentionedUserIds.Distinct())
        {
            Mentions.Add(new CommentMention(Id, userId));
        }
    }
}
