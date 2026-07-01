using System;
using Volo.Abp.Domain.Entities;

namespace DevTracker.Collaboration;

/// <summary>
/// A single @-mention of a user inside a <see cref="Comment"/>. A user can be
/// mentioned at most once per comment (composite key).
/// </summary>
public class CommentMention : Entity
{
    /// <summary>Owning comment.</summary>
    public virtual Guid CommentId { get; protected set; }

    /// <summary>The mentioned user.</summary>
    public virtual Guid MentionedUserId { get; protected set; }

    protected CommentMention()
    {
    }

    public CommentMention(Guid commentId, Guid mentionedUserId)
    {
        CommentId = commentId;
        MentionedUserId = mentionedUserId;
    }

    public override object[] GetKeys()
    {
        return new object[] { CommentId, MentionedUserId };
    }
}
