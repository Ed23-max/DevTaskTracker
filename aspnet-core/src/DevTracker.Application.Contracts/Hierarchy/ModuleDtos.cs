using System;
using System.ComponentModel.DataAnnotations;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Hierarchy;

public class ModuleDto : FullAuditedEntityDto<Guid>
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? OwnerId { get; set; }
    public Guid ProjectId { get; set; }
    public Guid ProcessId { get; set; }
    public ContainerStatus Status { get; set; }
    public int Order { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? DueDate { get; set; }
    public DateTime? CompletedDate { get; set; }
}

public class CreateUpdateModuleDto
{
    [Required]
    public Guid ProjectId { get; set; }

    [Required]
    public Guid ProcessId { get; set; }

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

public class GetModuleListInput : PagedAndSortedResultRequestDto
{
    public Guid? ProjectId { get; set; }
    public Guid? ProcessId { get; set; }
    public ContainerStatus? Status { get; set; }
    public string? Filter { get; set; }
}
