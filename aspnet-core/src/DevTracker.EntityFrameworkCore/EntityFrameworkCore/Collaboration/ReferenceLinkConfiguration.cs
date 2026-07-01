using DevTracker.Collaboration;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Collaboration;

public class ReferenceLinkConfiguration : IEntityTypeConfiguration<ReferenceLink>
{
    public void Configure(EntityTypeBuilder<ReferenceLink> b)
    {
        b.ConfigureDevTracker("ReferenceLinks");

        b.Property(x => x.EntityType).IsRequired().HasMaxLength(DevTrackerFieldLengths.NameMax);
        b.Property(x => x.Title).IsRequired().HasMaxLength(DevTrackerFieldLengths.TitleMax);
        b.Property(x => x.Url).IsRequired().HasMaxLength(DevTrackerFieldLengths.UrlMax);

        b.HasIndex(x => new { x.EntityType, x.EntityId });
    }
}
