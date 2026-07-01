using System;
using System.ComponentModel.DataAnnotations;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Hierarchy;

public class WorkspaceDto : FullAuditedEntityDto<Guid>
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? OwnerId { get; set; }
    public ContainerStatus Status { get; set; }
    public string Slug { get; set; } = string.Empty;
    public string? Color { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? DueDate { get; set; }
    public DateTime? CompletedDate { get; set; }
}

public class CreateUpdateWorkspaceDto
{
    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? Description { get; set; }

    public Guid? OwnerId { get; set; }

    public ContainerStatus Status { get; set; } = ContainerStatus.Planning;

    [Required]
    [StringLength(DevTrackerFieldLengths.SlugMax)]
    public string Slug { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.ColorMax)]
    public string? Color { get; set; }

    public DateTime? StartDate { get; set; }
    public DateTime? DueDate { get; set; }
    public DateTime? CompletedDate { get; set; }
}

public class GetWorkspaceListInput : PagedAndSortedResultRequestDto
{
    public ContainerStatus? Status { get; set; }
    public string? Filter { get; set; }
}
