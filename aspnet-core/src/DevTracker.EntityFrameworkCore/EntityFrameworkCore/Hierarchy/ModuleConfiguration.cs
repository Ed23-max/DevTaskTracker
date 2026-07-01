using DevTracker.Hierarchy;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Hierarchy;

public class ModuleConfiguration : IEntityTypeConfiguration<Module>
{
    public void Configure(EntityTypeBuilder<Module> b)
    {
        b.ConfigureDevTracker("Modules");

        b.Property(x => x.Title).IsRequired().HasMaxLength(DevTrackerFieldLengths.TitleMax);
        b.Property(x => x.Description).HasMaxLength(DevTrackerFieldLengths.DescriptionMax);

        b.HasIndex(x => x.ProjectId);
        b.HasIndex(x => x.ProcessId);
        b.HasIndex(x => x.Status);
        b.HasIndex(x => x.OwnerId);
    }
}
