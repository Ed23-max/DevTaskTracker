using DevTracker.Engagement;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Engagement;

public class SavedFilterConfiguration : IEntityTypeConfiguration<SavedFilter>
{
    public void Configure(EntityTypeBuilder<SavedFilter> b)
    {
        b.ConfigureDevTracker("SavedFilters");

        b.Property(x => x.UserId).IsRequired();
        b.Property(x => x.Name).HasMaxLength(DevTrackerFieldLengths.NameMax).IsRequired();
        b.Property(x => x.EntityType).HasMaxLength(DevTrackerFieldLengths.NameMax).IsRequired();
        b.Property(x => x.QueryJson).HasMaxLength(DevTrackerFieldLengths.DescriptionMax).IsRequired();
        b.Property(x => x.IsShared).IsRequired();

        b.HasIndex(x => x.UserId);
    }
}
