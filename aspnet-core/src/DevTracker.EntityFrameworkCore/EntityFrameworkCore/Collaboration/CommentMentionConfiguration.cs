using DevTracker.Collaboration;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Collaboration;

public class CommentMentionConfiguration : IEntityTypeConfiguration<CommentMention>
{
    public void Configure(EntityTypeBuilder<CommentMention> b)
    {
        b.ConfigureDevTracker("CommentMentions");

        b.HasKey(x => new { x.CommentId, x.MentionedUserId });

        b.HasIndex(x => x.MentionedUserId);
    }
}
