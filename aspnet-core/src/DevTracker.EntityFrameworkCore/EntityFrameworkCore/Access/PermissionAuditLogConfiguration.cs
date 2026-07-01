using DevTracker.Access;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace DevTracker.EntityFrameworkCore.Access;

public class PermissionAuditLogConfiguration : IEntityTypeConfiguration<PermissionAuditLog>
{
    public void Configure(EntityTypeBuilder<PermissionAuditLog> b)
    {
        b.ConfigureDevTracker("PermissionAuditLogs");

        b.Property(x => x.Action)
            .IsRequired()
            .HasMaxLength(DevTrackerFieldLengths.NameMax);

        b.Property(x => x.TargetType)
            .IsRequired()
            .HasMaxLength(DevTrackerFieldLengths.NameMax);

        b.Property(x => x.TargetId)
            .HasMaxLength(DevTrackerFieldLengths.SlugMax);

        b.Property(x => x.DataJson)
            .HasMaxLength(DevTrackerFieldLengths.DescriptionMax);

        b.HasIndex(x => x.Action);
        b.HasIndex(x => x.ActorUserId);
        b.HasIndex(x => x.Timestamp);
    }
}
