using System;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Collaboration.Attachments;

public class AttachmentDto : FullAuditedEntityDto<Guid>
{
    public string EntityType { get; set; } = string.Empty;
    public Guid EntityId { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long SizeBytes { get; set; }
    public Guid? OwnerId { get; set; }
}

public class CreateAttachmentDto
{
    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string EntityType { get; set; } = string.Empty;

    [Required]
    public Guid EntityId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string FileName { get; set; } = string.Empty;

    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string ContentType { get; set; } = string.Empty;

    [Required]
    [MinLength(1)]
    public byte[] Content { get; set; } = Array.Empty<byte>();
}

/// <summary>Metadata plus raw bytes returned when downloading an attachment.</summary>
public class AttachmentDownloadDto
{
    public Guid Id { get; set; }
    public string FileName { get; set; } = string.Empty;
    public string ContentType { get; set; } = string.Empty;
    public long SizeBytes { get; set; }
    public byte[] Content { get; set; } = Array.Empty<byte>();
}

public class AttachmentGetListInput : PagedAndSortedResultRequestDto
{
    public string? EntityType { get; set; }
    public Guid? EntityId { get; set; }
}
