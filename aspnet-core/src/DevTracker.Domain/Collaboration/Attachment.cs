using System;
using DevTracker.Common;
using Volo.Abp;

namespace DevTracker.Collaboration;

/// <summary>
/// Metadata for a file attached to any DevTracker record via the polymorphic
/// (<see cref="EntityType"/>, <see cref="EntityId"/>) target. The binary payload
/// is stored separately in <see cref="AttachmentContent"/> (sharing the same id)
/// so metadata queries never load the bytes.
/// </summary>
public class Attachment : DevTrackerAggregateRoot
{
    /// <summary>Kind of record this attachment targets (see <see cref="DevTrackerEntityTypes"/>).</summary>
    public virtual string EntityType { get; protected set; } = string.Empty;

    /// <summary>Id of the targeted record.</summary>
    public virtual Guid EntityId { get; protected set; }

    /// <summary>Original file name including extension.</summary>
    public virtual string FileName { get; protected set; } = string.Empty;

    /// <summary>MIME content type of the file.</summary>
    public virtual string ContentType { get; protected set; } = string.Empty;

    /// <summary>Size of the stored payload in bytes.</summary>
    public virtual long SizeBytes { get; protected set; }

    protected Attachment()
    {
    }

    public Attachment(
        Guid id,
        string entityType,
        Guid entityId,
        string fileName,
        string contentType,
        long sizeBytes)
        : base(id)
    {
        EntityType = Check.NotNullOrWhiteSpace(entityType, nameof(entityType), DevTrackerFieldLengths.NameMax);
        EntityId = entityId;
        FileName = Check.NotNullOrWhiteSpace(fileName, nameof(fileName), DevTrackerFieldLengths.TitleMax);
        ContentType = Check.NotNullOrWhiteSpace(contentType, nameof(contentType), DevTrackerFieldLengths.NameMax);

        if (sizeBytes < 0)
        {
            throw new ArgumentException("Attachment size cannot be negative.", nameof(sizeBytes));
        }

        SizeBytes = sizeBytes;
    }
}
