using System;
using System.ComponentModel.DataAnnotations;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Hierarchy;

public class CompanyDto : FullAuditedEntityDto<Guid>
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? OwnerId { get; set; }
    public Guid WorkspaceId { get; set; }
    public ContainerStatus Status { get; set; }
    public string? Industry { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? DueDate { get; set; }
    public DateTime? CompletedDate { get; set; }
}

public class CreateUpdateCompanyDto
{
    [Required]
    public Guid WorkspaceId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? Description { get; set; }

    public Guid? OwnerId { get; set; }

    public ContainerStatus Status { get; set; } = ContainerStatus.Planning;

    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string? Industry { get; set; }

    public DateTime? StartDate { get; set; }
    public DateTime? DueDate { get; set; }
    public DateTime? CompletedDate { get; set; }
}

public class GetCompanyListInput : PagedAndSortedResultRequestDto
{
    public Guid? WorkspaceId { get; set; }
    public ContainerStatus? Status { get; set; }
    public string? Filter { get; set; }
}
