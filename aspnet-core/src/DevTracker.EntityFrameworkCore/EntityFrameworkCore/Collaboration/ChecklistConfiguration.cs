using DevTracker.Collaboration;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Collaboration;

public class ChecklistConfiguration : IEntityTypeConfiguration<Checklist>
{
    public void Configure(EntityTypeBuilder<Checklist> b)
    {
        b.ConfigureDevTracker("Checklists");

        b.Property(x => x.Title).IsRequired().HasMaxLength(DevTrackerFieldLengths.TitleMax);

        b.HasIndex(x => x.WorkItemId);

        b.HasMany(x => x.Items)
            .WithOne()
            .HasForeignKey(i => i.ChecklistId)
            .IsRequired()
            .OnDelete(DeleteBehavior.Cascade);

        b.Navigation(x => x.Items).AutoInclude(false);
    }
}
