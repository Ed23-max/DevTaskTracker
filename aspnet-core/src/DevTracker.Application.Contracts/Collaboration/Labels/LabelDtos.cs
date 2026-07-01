using System;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Collaboration.Labels;

public class LabelDto : FullAuditedEntityDto<Guid>
{
    public Guid ProjectId { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Color { get; set; } = string.Empty;
}

public class CreateUpdateLabelDto
{
    [Required]
    public Guid ProjectId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(DevTrackerFieldLengths.ColorMax)]
    public string Color { get; set; } = string.Empty;
}

public class LabelGetListInput : PagedAndSortedResultRequestDto
{
    public Guid? ProjectId { get; set; }
    public string? Filter { get; set; }
}

public class WorkItemLabelDto
{
    public Guid WorkItemId { get; set; }
    public Guid LabelId { get; set; }
}

public class AssignWorkItemLabelDto
{
    [Required]
    public Guid WorkItemId { get; set; }

    [Required]
    public Guid LabelId { get; set; }
}
