using System;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Collaboration.References;

public class ReferenceLinkDto : FullAuditedEntityDto<Guid>
{
    public string EntityType { get; set; } = string.Empty;
    public Guid EntityId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Url { get; set; } = string.Empty;
    public Guid? OwnerId { get; set; }
}

public class CreateUpdateReferenceLinkDto
{
    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string EntityType { get; set; } = string.Empty;

    [Required]
    public Guid EntityId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    [Required]
    [StringLength(DevTrackerFieldLengths.UrlMax)]
    [Url]
    public string Url { get; set; } = string.Empty;
}

public class ReferenceLinkGetListInput : PagedAndSortedResultRequestDto
{
    public string? EntityType { get; set; }
    public Guid? EntityId { get; set; }
}
