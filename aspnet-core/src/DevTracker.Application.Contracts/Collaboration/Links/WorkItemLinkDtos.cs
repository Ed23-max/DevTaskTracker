using System;
using System.ComponentModel.DataAnnotations;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Collaboration.Links;

public class WorkItemLinkDto : FullAuditedEntityDto<Guid>
{
    public Guid SourceWorkItemId { get; set; }
    public Guid TargetWorkItemId { get; set; }
    public WorkItemLinkType Type { get; set; }
}

public class CreateWorkItemLinkDto
{
    [Required]
    public Guid SourceWorkItemId { get; set; }

    [Required]
    public Guid TargetWorkItemId { get; set; }

    [Required]
    public WorkItemLinkType Type { get; set; }
}

public class WorkItemLinkGetListInput : PagedAndSortedResultRequestDto
{
    public Guid? SourceWorkItemId { get; set; }
    public Guid? TargetWorkItemId { get; set; }
    public WorkItemLinkType? Type { get; set; }
}
