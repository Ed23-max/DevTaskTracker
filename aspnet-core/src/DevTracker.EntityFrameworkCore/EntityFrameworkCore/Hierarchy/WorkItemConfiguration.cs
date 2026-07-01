using DevTracker.Hierarchy;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Hierarchy;

public class WorkItemConfiguration : IEntityTypeConfiguration<WorkItem>
{
    public void Configure(EntityTypeBuilder<WorkItem> b)
    {
        b.ConfigureDevTracker("WorkItems");

        b.Property(x => x.Title).IsRequired().HasMaxLength(DevTrackerFieldLengths.TitleMax);
        b.Property(x => x.Description).HasMaxLength(DevTrackerFieldLengths.DescriptionMax);
        b.Property(x => x.AcceptanceCriteria).HasMaxLength(DevTrackerFieldLengths.DescriptionMax);
        b.Property(x => x.ExternalCode).HasMaxLength(DevTrackerFieldLengths.CodeMax);
        b.Property(x => x.StoryPoints).HasColumnType("decimal(9,2)");

        b.HasIndex(x => x.ProjectId);
        b.HasIndex(x => x.ModuleId);
        b.HasIndex(x => x.ParentWorkItemId);
        b.HasIndex(x => x.AssigneeId);
        b.HasIndex(x => x.SprintId);
        b.HasIndex(x => x.ReleaseId);
        b.HasIndex(x => x.MilestoneId);
        b.HasIndex(x => x.Status);
        b.HasIndex(x => x.Type);
        b.HasIndex(x => x.OwnerId);
    }
}
