using System;
using System.ComponentModel.DataAnnotations;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Hierarchy;

public class ProjectDto : FullAuditedEntityDto<Guid>
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? OwnerId { get; set; }
    public Guid WorkspaceId { get; set; }
    public Guid CompanyId { get; set; }
    public ContainerStatus Status { get; set; }
    public string Key { get; set; } = string.Empty;
    public string? Color { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? DueDate { get; set; }
    public DateTime? CompletedDate { get; set; }
}

public class CreateUpdateProjectDto
{
    [Required]
    public Guid WorkspaceId { get; set; }

    [Required]
    public Guid CompanyId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? Description { get; set; }

    public Guid? OwnerId { get; set; }

    public ContainerStatus Status { get; set; } = ContainerStatus.Planning;

    [Required]
    [StringLength(DevTrackerFieldLengths.CodeMax)]
    public string Key { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.ColorMax)]
    public string? Color { get; set; }

    public DateTime? StartDate { get; set; }
    public DateTime? DueDate { get; set; }
    public DateTime? CompletedDate { get; set; }
}

public class GetProjectListInput : PagedAndSortedResultRequestDto
{
    public Guid? WorkspaceId { get; set; }
    public Guid? CompanyId { get; set; }
    public ContainerStatus? Status { get; set; }
    public string? Filter { get; set; }
}
