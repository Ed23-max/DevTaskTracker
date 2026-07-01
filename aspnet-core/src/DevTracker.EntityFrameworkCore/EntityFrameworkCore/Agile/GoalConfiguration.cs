using DevTracker.Agile;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Agile;

public class GoalConfiguration : IEntityTypeConfiguration<Goal>
{
    public void Configure(EntityTypeBuilder<Goal> b)
    {
        b.ConfigureDevTracker("Goals");

        b.Property(x => x.Title).IsRequired().HasMaxLength(DevTrackerFieldLengths.TitleMax);
        b.Property(x => x.Description).HasMaxLength(DevTrackerFieldLengths.DescriptionMax);

        b.HasIndex(x => x.ProjectId);
        b.HasIndex(x => x.Status);
        b.HasIndex(x => x.TargetDate);

        b.HasMany(x => x.Objectives)
            .WithOne()
            .HasForeignKey(o => o.GoalId)
            .IsRequired()
            .OnDelete(DeleteBehavior.Cascade);

        b.Navigation(x => x.Objectives).AutoInclude();
    }
}

public class ObjectiveConfiguration : IEntityTypeConfiguration<Objective>
{
    public void Configure(EntityTypeBuilder<Objective> b)
    {
        b.ConfigureDevTracker("Objectives");

        b.Property(x => x.Title).IsRequired().HasMaxLength(DevTrackerFieldLengths.TitleMax);
        b.Property(x => x.ProgressPercent).HasColumnType("decimal(5,2)");

        b.HasIndex(x => x.GoalId);
    }
}
