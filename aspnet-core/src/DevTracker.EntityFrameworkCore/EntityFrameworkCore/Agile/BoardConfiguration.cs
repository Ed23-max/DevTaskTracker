using DevTracker.Agile;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Agile;

public class BoardConfiguration : IEntityTypeConfiguration<Board>
{
    public void Configure(EntityTypeBuilder<Board> b)
    {
        b.ConfigureDevTracker("Boards");

        b.Property(x => x.Title).IsRequired().HasMaxLength(DevTrackerFieldLengths.TitleMax);
        b.Property(x => x.Description).HasMaxLength(DevTrackerFieldLengths.DescriptionMax);

        b.HasIndex(x => x.ProjectId);
        b.HasIndex(x => x.Type);

        b.HasMany(x => x.Columns)
            .WithOne()
            .HasForeignKey(c => c.BoardId)
            .IsRequired()
            .OnDelete(DeleteBehavior.Cascade);

        b.Navigation(x => x.Columns).AutoInclude();
    }
}

public class BoardColumnConfiguration : IEntityTypeConfiguration<BoardColumn>
{
    public void Configure(EntityTypeBuilder<BoardColumn> b)
    {
        b.ConfigureDevTracker("BoardColumns");

        b.Property(x => x.Name).IsRequired().HasMaxLength(DevTrackerFieldLengths.NameMax);

        b.HasIndex(x => x.BoardId);
        b.HasIndex(x => new { x.BoardId, x.Order });
    }
}
