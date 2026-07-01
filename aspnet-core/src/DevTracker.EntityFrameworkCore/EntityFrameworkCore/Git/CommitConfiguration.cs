using DevTracker.Git;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Git;

public class CommitConfiguration : IEntityTypeConfiguration<Commit>
{
    public void Configure(EntityTypeBuilder<Commit> b)
    {
        b.ConfigureDevTracker("Commits");

        b.Property(x => x.Sha).IsRequired().HasMaxLength(DevTrackerFieldLengths.NameMax);
        b.Property(x => x.Message).HasMaxLength(DevTrackerFieldLengths.DescriptionMax);
        b.Property(x => x.AuthorName).HasMaxLength(DevTrackerFieldLengths.NameMax);
        b.Property(x => x.AuthorEmail).HasMaxLength(DevTrackerFieldLengths.NameMax);
        b.Property(x => x.Repository).HasMaxLength(DevTrackerFieldLengths.ShortTextMax);
        b.Property(x => x.Branch).HasMaxLength(DevTrackerFieldLengths.ShortTextMax);

        b.HasIndex(x => x.WorkItemId);
        b.HasIndex(x => x.ProjectId);
        b.HasIndex(x => x.AuthorEmail);
        b.HasIndex(x => x.CommittedAt);
        b.HasIndex(x => x.Sha).IsUnique().HasFilter("[IsDeleted] = 0");
    }
}
