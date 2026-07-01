using DevTracker.Collaboration;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Collaboration;

public class AttachmentConfiguration : IEntityTypeConfiguration<Attachment>
{
    public void Configure(EntityTypeBuilder<Attachment> b)
    {
        b.ConfigureDevTracker("Attachments");

        b.Property(x => x.EntityType).IsRequired().HasMaxLength(DevTrackerFieldLengths.NameMax);
        b.Property(x => x.FileName).IsRequired().HasMaxLength(DevTrackerFieldLengths.TitleMax);
        b.Property(x => x.ContentType).IsRequired().HasMaxLength(DevTrackerFieldLengths.NameMax);

        b.HasIndex(x => new { x.EntityType, x.EntityId });
    }
}
