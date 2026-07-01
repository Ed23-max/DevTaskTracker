using DevTracker.Collaboration;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Collaboration;

public class ActivityLogConfiguration : IEntityTypeConfiguration<ActivityLog>
{
    public void Configure(EntityTypeBuilder<ActivityLog> b)
    {
        b.ConfigureDevTracker("ActivityLogs");

        b.Property(x => x.Action).IsRequired().HasMaxLength(DevTrackerFieldLengths.NameMax);
        b.Property(x => x.DataJson).HasMaxLength(DevTrackerFieldLengths.DescriptionMax);

        b.HasIndex(x => new { x.EntityType, x.EntityId });
        b.HasIndex(x => x.UserId);
        b.HasIndex(x => x.Timestamp);
    }
}
