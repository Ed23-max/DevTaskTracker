using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Collaboration.Checklists;

public class ChecklistDto : FullAuditedEntityDto<Guid>
{
    public Guid WorkItemId { get; set; }
    public string Title { get; set; } = string.Empty;
    public List<ChecklistItemDto> Items { get; set; } = new();
}

public class ChecklistItemDto : EntityDto<Guid>
{
    public Guid ChecklistId { get; set; }
    public string Text { get; set; } = string.Empty;
    public bool IsDone { get; set; }
    public int Order { get; set; }
}

public class CreateUpdateChecklistDto
{
    [Required]
    public Guid WorkItemId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;
}

public class CreateChecklistItemDto
{
    [Required]
    [StringLength(DevTrackerFieldLengths.ShortTextMax)]
    public string Text { get; set; } = string.Empty;
}

public class ToggleChecklistItemDto
{
    public bool? IsDone { get; set; }
}

public class ReorderChecklistDto
{
    [Required]
    public List<Guid> OrderedItemIds { get; set; } = new();
}

public class ChecklistGetListInput : PagedAndSortedResultRequestDto
{
    public Guid? WorkItemId { get; set; }
}
