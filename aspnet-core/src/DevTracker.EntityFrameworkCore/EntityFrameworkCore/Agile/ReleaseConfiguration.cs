using DevTracker.Agile;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Agile;

public class ReleaseConfiguration : IEntityTypeConfiguration<Release>
{
    public void Configure(EntityTypeBuilder<Release> b)
    {
        b.ConfigureDevTracker("Releases");

        b.Property(x => x.Title).IsRequired().HasMaxLength(DevTrackerFieldLengths.TitleMax);
        b.Property(x => x.Description).HasMaxLength(DevTrackerFieldLengths.DescriptionMax);
        b.Property(x => x.Version).IsRequired().HasMaxLength(DevTrackerFieldLengths.CodeMax);
        b.Property(x => x.Notes).HasMaxLength(DevTrackerFieldLengths.DescriptionMax);

        b.HasIndex(x => x.ProjectId);
        b.HasIndex(x => x.Status);
        b.HasIndex(x => x.ReleaseDate);
    }
}
