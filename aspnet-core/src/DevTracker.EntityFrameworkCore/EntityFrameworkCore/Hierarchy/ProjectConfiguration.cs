using DevTracker.Hierarchy;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Hierarchy;

public class ProjectConfiguration : IEntityTypeConfiguration<Project>
{
    public void Configure(EntityTypeBuilder<Project> b)
    {
        b.ConfigureDevTracker("Projects");

        b.Property(x => x.Title).IsRequired().HasMaxLength(DevTrackerFieldLengths.TitleMax);
        b.Property(x => x.Description).HasMaxLength(DevTrackerFieldLengths.DescriptionMax);
        b.Property(x => x.Key).IsRequired().HasMaxLength(DevTrackerFieldLengths.CodeMax);
        b.Property(x => x.Color).HasMaxLength(DevTrackerFieldLengths.ColorMax);

        b.HasIndex(x => x.WorkspaceId);
        b.HasIndex(x => x.Status);
        b.HasIndex(x => x.OwnerId);
        // Filtered so soft-deleted projects don't permanently reserve their key.
        b.HasIndex(x => new { x.WorkspaceId, x.Key }).IsUnique().HasFilter("[IsDeleted] = 0");
    }
}
