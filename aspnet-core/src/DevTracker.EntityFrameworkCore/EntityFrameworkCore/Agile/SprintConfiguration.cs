using DevTracker.Agile;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Agile;

public class SprintConfiguration : IEntityTypeConfiguration<Sprint>
{
    public void Configure(EntityTypeBuilder<Sprint> b)
    {
        b.ConfigureDevTracker("Sprints");

        b.Property(x => x.Title).IsRequired().HasMaxLength(DevTrackerFieldLengths.TitleMax);
        b.Property(x => x.Description).HasMaxLength(DevTrackerFieldLengths.DescriptionMax);
        b.Property(x => x.Goal).HasMaxLength(DevTrackerFieldLengths.ShortTextMax);
        b.Property(x => x.CommittedPoints).HasColumnType("decimal(18,2)");

        b.HasIndex(x => x.ProjectId);
        b.HasIndex(x => x.Status);
        b.HasIndex(x => new { x.StartDate, x.EndDate });
    }
}
