using DevTracker.Access;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Access;

public class ResourceMemberConfiguration : IEntityTypeConfiguration<ResourceMember>
{
    public void Configure(EntityTypeBuilder<ResourceMember> b)
    {
        b.ConfigureDevTracker("ResourceMembers");

        b.Property(x => x.ResourceType)
            .IsRequired()
            .HasMaxLength(DevTrackerFieldLengths.NameMax);

        b.Property(x => x.ScopeRole)
            .IsRequired()
            .HasMaxLength(DevTrackerFieldLengths.NameMax);

        b.HasIndex(x => new { x.ResourceType, x.ResourceId });
        b.HasIndex(x => x.UserId);

        // A user holds a given scope-role over a given resource at most once.
        // Filtered so a soft-deleted grant doesn't block re-granting the same scope.
        b.HasIndex(x => new { x.ResourceType, x.ResourceId, x.UserId, x.ScopeRole })
            .IsUnique()
            .HasFilter("[IsDeleted] = 0");
    }
}
