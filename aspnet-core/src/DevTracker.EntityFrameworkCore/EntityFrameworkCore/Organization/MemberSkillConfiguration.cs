using DevTracker.Organization;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Organization;

public class MemberSkillConfiguration : IEntityTypeConfiguration<MemberSkill>
{
    public void Configure(EntityTypeBuilder<MemberSkill> b)
    {
        b.ConfigureDevTracker("MemberSkills");

        b.Property(x => x.Name).IsRequired().HasMaxLength(DevTrackerFieldLengths.NameMax);

        b.HasIndex(x => x.MemberProfileId);
        b.HasIndex(x => new { x.MemberProfileId, x.Name }).IsUnique();
    }
}
