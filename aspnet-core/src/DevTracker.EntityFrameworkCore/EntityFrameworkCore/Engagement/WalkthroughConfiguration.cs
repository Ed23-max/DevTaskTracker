using DevTracker.Engagement.Walkthroughs;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Engagement;

public class WalkthroughConfiguration : IEntityTypeConfiguration<Walkthrough>
{
    public void Configure(EntityTypeBuilder<Walkthrough> b)
    {
        b.ConfigureDevTracker("Walkthroughs");

        b.Property(x => x.Title).IsRequired().HasMaxLength(DevTrackerFieldLengths.TitleMax);
        b.Property(x => x.BuilderId).IsRequired();
        b.Property(x => x.Cadence).IsRequired().HasMaxLength(DevTrackerFieldLengths.NameMax);
        b.Property(x => x.DurationMinutes).IsRequired();

        b.HasIndex(x => x.BuilderId);
        b.HasIndex(x => x.ProjectId);

        b.HasMany(x => x.Notes)
            .WithOne()
            .HasForeignKey(n => n.WalkthroughId)
            .IsRequired()
            .OnDelete(DeleteBehavior.Cascade);

        b.Navigation(x => x.Notes).AutoInclude(false);
    }
}
