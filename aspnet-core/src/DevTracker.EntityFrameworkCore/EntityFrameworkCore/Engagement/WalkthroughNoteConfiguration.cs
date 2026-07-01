using DevTracker.Engagement.Walkthroughs;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Engagement;

public class WalkthroughNoteConfiguration : IEntityTypeConfiguration<WalkthroughNote>
{
    public void Configure(EntityTypeBuilder<WalkthroughNote> b)
    {
        b.ConfigureDevTracker("WalkthroughNotes");

        b.Property(x => x.Notes).IsRequired().HasMaxLength(DevTrackerFieldLengths.DescriptionMax);
        b.Property(x => x.Outcome).HasMaxLength(DevTrackerFieldLengths.DescriptionMax);
        b.Property(x => x.SessionDate).IsRequired();
        b.Property(x => x.AuthorId).IsRequired();

        b.HasIndex(x => x.WalkthroughId);
    }
}
