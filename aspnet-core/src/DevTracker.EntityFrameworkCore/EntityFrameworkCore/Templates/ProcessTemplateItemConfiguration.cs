using DevTracker.Templates;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Templates;

public class ProcessTemplateItemConfiguration : IEntityTypeConfiguration<ProcessTemplateItem>
{
    public void Configure(EntityTypeBuilder<ProcessTemplateItem> b)
    {
        b.ConfigureDevTracker("ProcessTemplateItems");

        b.Property(x => x.Title).IsRequired().HasMaxLength(DevTrackerFieldLengths.TitleMax);
        b.Property(x => x.StoryPoints).HasColumnType("decimal(9,2)");

        b.HasIndex(x => x.TemplateId);
        b.HasIndex(x => x.ParentItemId);
    }
}
