using System;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Collaboration.Watchers;

public class WatcherDto : FullAuditedEntityDto<Guid>
{
    public string EntityType { get; set; } = string.Empty;
    public Guid EntityId { get; set; }
    public Guid UserId { get; set; }
}

public class CreateUpdateWatcherDto
{
    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string EntityType { get; set; } = string.Empty;

    [Required]
    public Guid EntityId { get; set; }

    [Required]
    public Guid UserId { get; set; }
}

public class WatcherGetListInput : PagedAndSortedResultRequestDto
{
    public string? EntityType { get; set; }
    public Guid? EntityId { get; set; }
    public Guid? UserId { get; set; }
}
