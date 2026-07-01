using System;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Collaboration.Activities;

public class ActivityLogDto : EntityDto<Guid>
{
    public string EntityType { get; set; } = string.Empty;
    public Guid EntityId { get; set; }
    public Guid? UserId { get; set; }
    public string Action { get; set; } = string.Empty;
    public string? DataJson { get; set; }
    public DateTime Timestamp { get; set; }
}

public class CreateActivityLogDto
{
    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string EntityType { get; set; } = string.Empty;

    [Required]
    public Guid EntityId { get; set; }

    public Guid? UserId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string Action { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? DataJson { get; set; }
}

public class ActivityLogGetListInput : PagedAndSortedResultRequestDto
{
    public string? EntityType { get; set; }
    public Guid? EntityId { get; set; }
    public Guid? UserId { get; set; }
}
