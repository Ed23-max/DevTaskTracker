using DevTracker.Engagement;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Engagement;

public class StandupConfiguration : IEntityTypeConfiguration<Standup>
{
    public void Configure(EntityTypeBuilder<Standup> b)
    {
        b.ConfigureDevTracker("Standups");

        b.Property(x => x.ProjectId).IsRequired();
        b.Property(x => x.UserId).IsRequired();
        b.Property(x => x.Date).HasColumnType("date").IsRequired();
        b.Property(x => x.Yesterday).HasMaxLength(DevTrackerFieldLengths.DescriptionMax).IsRequired();
        b.Property(x => x.Today).HasMaxLength(DevTrackerFieldLengths.DescriptionMax).IsRequired();
        b.Property(x => x.Blockers).HasMaxLength(DevTrackerFieldLengths.DescriptionMax);

        b.HasIndex(x => new { x.ProjectId, x.UserId, x.Date }).IsUnique().HasFilter("[IsDeleted] = 0");
    }
}
