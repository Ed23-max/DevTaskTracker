using DevTracker.Collaboration;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Collaboration;

public class CommentConfiguration : IEntityTypeConfiguration<Comment>
{
    public void Configure(EntityTypeBuilder<Comment> b)
    {
        b.ConfigureDevTracker("Comments");

        b.Property(x => x.EntityType).IsRequired().HasMaxLength(DevTrackerFieldLengths.NameMax);
        b.Property(x => x.Text).IsRequired().HasMaxLength(DevTrackerFieldLengths.CommentMax);

        b.HasIndex(x => new { x.EntityType, x.EntityId });
        b.HasIndex(x => x.ParentCommentId);

        b.HasMany(x => x.Mentions)
            .WithOne()
            .HasForeignKey(m => m.CommentId)
            .IsRequired()
            .OnDelete(DeleteBehavior.Cascade);

        b.Navigation(x => x.Mentions).AutoInclude(false);
    }
}
