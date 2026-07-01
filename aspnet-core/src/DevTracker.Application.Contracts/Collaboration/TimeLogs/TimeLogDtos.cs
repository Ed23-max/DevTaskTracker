using System;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Collaboration.TimeLogs;

public class TimeLogDto : FullAuditedEntityDto<Guid>
{
    public Guid WorkItemId { get; set; }
    public Guid UserId { get; set; }
    public int Minutes { get; set; }
    public DateTime WorkedOn { get; set; }
    public string? Notes { get; set; }
}

public class CreateUpdateTimeLogDto
{
    [Required]
    public Guid WorkItemId { get; set; }

    [Required]
    public Guid UserId { get; set; }

    [Range(1, int.MaxValue)]
    public int Minutes { get; set; }

    [Required]
    public DateTime WorkedOn { get; set; }

    [StringLength(DevTrackerFieldLengths.ShortTextMax)]
    public string? Notes { get; set; }
}

public class TimeLogGetListInput : PagedAndSortedResultRequestDto
{
    public Guid? WorkItemId { get; set; }
    public Guid? UserId { get; set; }
    public DateTime? FromDate { get; set; }
    public DateTime? ToDate { get; set; }
}
