using DevTracker.Organization;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Organization;

public class MemberProfileConfiguration : IEntityTypeConfiguration<MemberProfile>
{
    public void Configure(EntityTypeBuilder<MemberProfile> b)
    {
        b.ConfigureDevTracker("MemberProfiles");

        b.Property(x => x.Headline).HasMaxLength(DevTrackerFieldLengths.ShortTextMax);
        b.Property(x => x.TimeZone).HasMaxLength(DevTrackerFieldLengths.NameMax);
        b.Property(x => x.WeeklyCapacityHours).HasPrecision(9, 2);
        b.Property(x => x.Availability).HasConversion<byte>();

        b.HasIndex(x => x.UserId).IsUnique().HasFilter("[IsDeleted] = 0");

        b.HasMany(x => x.Skills)
            .WithOne()
            .HasForeignKey(s => s.MemberProfileId)
            .IsRequired()
            .OnDelete(DeleteBehavior.Cascade);

        b.Navigation(x => x.Skills).AutoInclude();
    }
}
