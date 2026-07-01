using DevTracker.Engagement;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Engagement;

public class NotificationConfiguration : IEntityTypeConfiguration<Notification>
{
    public void Configure(EntityTypeBuilder<Notification> b)
    {
        b.ConfigureDevTracker("Notifications");

        b.Property(x => x.UserId).IsRequired();
        b.Property(x => x.Title).HasMaxLength(DevTrackerFieldLengths.TitleMax).IsRequired();
        b.Property(x => x.Text).HasMaxLength(DevTrackerFieldLengths.ShortTextMax);
        b.Property(x => x.Type).IsRequired();
        b.Property(x => x.IsRead).IsRequired();
        b.Property(x => x.Link).HasMaxLength(DevTrackerFieldLengths.UrlMax);

        b.HasIndex(x => new { x.UserId, x.IsRead });
    }
}
