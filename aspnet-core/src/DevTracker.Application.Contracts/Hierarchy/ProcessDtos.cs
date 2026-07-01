using System;
using System.ComponentModel.DataAnnotations;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Hierarchy;

public class ProcessDto : FullAuditedEntityDto<Guid>
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? OwnerId { get; set; }
    public Guid ProjectId { get; set; }
    public ContainerStatus Status { get; set; }
    public int Order { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? DueDate { get; set; }
    public DateTime? CompletedDate { get; set; }
}

public class CreateUpdateProcessDto
{
    [Required]
    public Guid ProjectId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? Description { get; set; }

    public Guid? OwnerId { get; set; }

    public ContainerStatus Status { get; set; } = ContainerStatus.Planning;

    [Range(0, int.MaxValue)]
    public int Order { get; set; }

    public DateTime? StartDate { get; set; }
    public DateTime? DueDate { get; set; }
    public DateTime? CompletedDate { get; set; }
}

public class GetProcessListInput : PagedAndSortedResultRequestDto
{
    public Guid? ProjectId { get; set; }
    public ContainerStatus? Status { get; set; }
    public string? Filter { get; set; }
}
