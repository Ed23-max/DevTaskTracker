using DevTracker.Collaboration;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Collaboration;

public class AttachmentContentConfiguration : IEntityTypeConfiguration<AttachmentContent>
{
    public void Configure(EntityTypeBuilder<AttachmentContent> b)
    {
        b.ConfigureDevTracker("AttachmentContents");

        // Id equals the owning Attachment id (shared primary key, not database-generated).
        b.Property(x => x.Id).ValueGeneratedNever();

        b.Property(x => x.Content).IsRequired().HasColumnType("varbinary(max)");
    }
}
