using DevTracker.Organization;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Organization;

public class ProjectMembershipConfiguration : IEntityTypeConfiguration<ProjectMembership>
{
    public void Configure(EntityTypeBuilder<ProjectMembership> b)
    {
        b.ConfigureDevTracker("ProjectMemberships");

        b.Property(x => x.ProjectRole).IsRequired().HasMaxLength(DevTrackerFieldLengths.NameMax);
        b.Property(x => x.Description).HasMaxLength(DevTrackerFieldLengths.DescriptionMax);

        b.HasIndex(x => x.ProjectId);
        b.HasIndex(x => x.UserId);
        b.HasIndex(x => new { x.ProjectId, x.UserId }).IsUnique().HasFilter("[IsDeleted] = 0");
    }
}
