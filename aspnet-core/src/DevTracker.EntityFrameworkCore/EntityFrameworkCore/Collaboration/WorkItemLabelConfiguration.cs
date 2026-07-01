using DevTracker.Collaboration;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Collaboration;

public class WorkItemLabelConfiguration : IEntityTypeConfiguration<WorkItemLabel>
{
    public void Configure(EntityTypeBuilder<WorkItemLabel> b)
    {
        b.ConfigureDevTracker("WorkItemLabels");

        b.HasKey(x => new { x.WorkItemId, x.LabelId });

        b.HasIndex(x => x.WorkItemId);
        b.HasIndex(x => x.LabelId);
    }
}
