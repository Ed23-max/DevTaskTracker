using DevTracker.Hierarchy;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Hierarchy;

public class WorkspaceConfiguration : IEntityTypeConfiguration<Workspace>
{
    public void Configure(EntityTypeBuilder<Workspace> b)
    {
        b.ConfigureDevTracker("Workspaces");

        b.Property(x => x.Title).IsRequired().HasMaxLength(DevTrackerFieldLengths.TitleMax);
        b.Property(x => x.Description).HasMaxLength(DevTrackerFieldLengths.DescriptionMax);
        b.Property(x => x.Slug).IsRequired().HasMaxLength(DevTrackerFieldLengths.SlugMax);
        b.Property(x => x.Color).HasMaxLength(DevTrackerFieldLengths.ColorMax);

        b.HasIndex(x => x.Slug).IsUnique().HasFilter("[IsDeleted] = 0");
        b.HasIndex(x => x.Status);
        b.HasIndex(x => x.OwnerId);
    }
}
