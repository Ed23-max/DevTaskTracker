using DevTracker.Organization;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Organization;

public class TeamMemberConfiguration : IEntityTypeConfiguration<TeamMember>
{
    public void Configure(EntityTypeBuilder<TeamMember> b)
    {
        b.ConfigureDevTracker("TeamMembers");

        b.Property(x => x.RoleInTeam).IsRequired().HasMaxLength(DevTrackerFieldLengths.NameMax);

        b.HasIndex(x => x.UserId);
        b.HasIndex(x => new { x.TeamId, x.UserId }).IsUnique();
    }
}
