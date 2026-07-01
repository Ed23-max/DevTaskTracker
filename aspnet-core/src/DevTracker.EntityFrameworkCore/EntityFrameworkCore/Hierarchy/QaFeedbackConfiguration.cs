using DevTracker.Hierarchy;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Hierarchy;

public class QaFeedbackConfiguration : IEntityTypeConfiguration<QaFeedback>
{
    public void Configure(EntityTypeBuilder<QaFeedback> b)
    {
        b.ConfigureDevTracker("QaFeedback");

        b.Property(x => x.Text).IsRequired().HasMaxLength(DevTrackerFieldLengths.CommentMax);
        b.HasIndex(x => x.WorkItemId);
        b.HasIndex(x => x.AuthorId);
        b.HasIndex(x => new { x.WorkItemId, x.Resolved });
    }
}
