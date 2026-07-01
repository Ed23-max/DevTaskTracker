using DevTracker.Collaboration;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Collaboration;

public class WatcherConfiguration : IEntityTypeConfiguration<Watcher>
{
    public void Configure(EntityTypeBuilder<Watcher> b)
    {
        b.ConfigureDevTracker("Watchers");

        b.Property(x => x.EntityType).IsRequired().HasMaxLength(DevTrackerFieldLengths.NameMax);

        b.HasIndex(x => new { x.EntityType, x.EntityId });
        b.HasIndex(x => x.UserId);
        b.HasIndex(x => new { x.EntityType, x.EntityId, x.UserId }).IsUnique().HasFilter("[IsDeleted] = 0");
    }
}
