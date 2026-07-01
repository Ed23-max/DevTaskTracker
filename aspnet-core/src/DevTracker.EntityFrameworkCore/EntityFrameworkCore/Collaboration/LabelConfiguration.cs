using DevTracker.Collaboration;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Collaboration;

public class LabelConfiguration : IEntityTypeConfiguration<Label>
{
    public void Configure(EntityTypeBuilder<Label> b)
    {
        b.ConfigureDevTracker("Labels");

        b.Property(x => x.Name).IsRequired().HasMaxLength(DevTrackerFieldLengths.NameMax);
        b.Property(x => x.Color).IsRequired().HasMaxLength(DevTrackerFieldLengths.ColorMax);

        b.HasIndex(x => x.ProjectId);
        b.HasIndex(x => new { x.ProjectId, x.Name });
    }
}
