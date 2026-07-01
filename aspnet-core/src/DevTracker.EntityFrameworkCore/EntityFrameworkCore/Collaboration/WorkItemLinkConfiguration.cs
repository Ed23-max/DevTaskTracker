using DevTracker.Collaboration;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Collaboration;

public class WorkItemLinkConfiguration : IEntityTypeConfiguration<WorkItemLink>
{
    public void Configure(EntityTypeBuilder<WorkItemLink> b)
    {
        b.ConfigureDevTracker("WorkItemLinks");

        b.HasIndex(x => x.SourceWorkItemId);
        b.HasIndex(x => x.TargetWorkItemId);
        b.HasIndex(x => new { x.SourceWorkItemId, x.TargetWorkItemId, x.Type }).IsUnique().HasFilter("[IsDeleted] = 0");
    }
}
