using System;
using Volo.Abp;
using Volo.Abp.Domain.Entities;

namespace DevTracker.Collaboration;

/// <summary>
/// The binary payload of an <see cref="Attachment"/>. Its <see cref="Entity{Guid}.Id"/>
/// equals the owning attachment id, giving a 1:1 shared-primary-key relationship
/// stored as <c>varbinary(max)</c> so no external blob storage is required.
/// </summary>
public class AttachmentContent : Entity<Guid>
{
    /// <summary>Raw file bytes.</summary>
    public virtual byte[] Content { get; protected set; } = Array.Empty<byte>();

    protected AttachmentContent()
    {
    }

    public AttachmentContent(Guid attachmentId, byte[] content)
        : base(attachmentId)
    {
        Content = Check.NotNull(content, nameof(content));
    }
}
