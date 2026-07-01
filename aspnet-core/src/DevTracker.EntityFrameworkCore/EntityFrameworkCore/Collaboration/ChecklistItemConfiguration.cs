using DevTracker.Collaboration;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Collaboration;

public class ChecklistItemConfiguration : IEntityTypeConfiguration<ChecklistItem>
{
    public void Configure(EntityTypeBuilder<ChecklistItem> b)
    {
        b.ConfigureDevTracker("ChecklistItems");

        b.Property(x => x.Text).IsRequired().HasMaxLength(DevTrackerFieldLengths.ShortTextMax);

        b.HasIndex(x => x.ChecklistId);
    }
}
