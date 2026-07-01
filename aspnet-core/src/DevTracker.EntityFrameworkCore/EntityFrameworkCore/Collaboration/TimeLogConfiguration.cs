using DevTracker.Collaboration;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Collaboration;

public class TimeLogConfiguration : IEntityTypeConfiguration<TimeLog>
{
    public void Configure(EntityTypeBuilder<TimeLog> b)
    {
        b.ConfigureDevTracker("TimeLogs");

        b.Property(x => x.Notes).HasMaxLength(DevTrackerFieldLengths.ShortTextMax);

        b.HasIndex(x => x.WorkItemId);
        b.HasIndex(x => x.UserId);
        b.HasIndex(x => x.WorkedOn);
    }
}
