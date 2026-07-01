using DevTracker.Templates;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Templates;

public class ProcessTemplateConfiguration : IEntityTypeConfiguration<ProcessTemplate>
{
    public void Configure(EntityTypeBuilder<ProcessTemplate> b)
    {
        b.ConfigureDevTracker("ProcessTemplates");

        b.Property(x => x.Name).IsRequired().HasMaxLength(DevTrackerFieldLengths.TitleMax);
        b.Property(x => x.Title).IsRequired().HasMaxLength(DevTrackerFieldLengths.TitleMax);
        b.Property(x => x.Description).HasMaxLength(DevTrackerFieldLengths.DescriptionMax);

        b.HasIndex(x => x.SourceProjectId);
        b.HasIndex(x => x.OwnerId);

        b.HasMany(x => x.Items)
            .WithOne()
            .HasForeignKey(i => i.TemplateId)
            .IsRequired()
            .OnDelete(DeleteBehavior.Cascade);

        b.Navigation(x => x.Items).AutoInclude(false);
    }
}
