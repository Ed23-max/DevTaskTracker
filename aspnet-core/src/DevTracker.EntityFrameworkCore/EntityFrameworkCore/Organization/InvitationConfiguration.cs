using DevTracker.Organization;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Organization;

public class InvitationConfiguration : IEntityTypeConfiguration<Invitation>
{
    public void Configure(EntityTypeBuilder<Invitation> b)
    {
        b.ConfigureDevTracker("Invitations");

        b.Property(x => x.Email).IsRequired().HasMaxLength(DevTrackerFieldLengths.ShortTextMax);
        b.Property(x => x.Token).IsRequired().HasMaxLength(DevTrackerFieldLengths.SlugMax);
        b.Property(x => x.Status).HasConversion<byte>();

        b.HasIndex(x => x.Token).IsUnique().HasFilter("[IsDeleted] = 0");
        b.HasIndex(x => x.ProjectId);
        b.HasIndex(x => x.TeamId);
        b.HasIndex(x => x.InvitedUserId);
        b.HasIndex(x => x.Email);
    }
}
