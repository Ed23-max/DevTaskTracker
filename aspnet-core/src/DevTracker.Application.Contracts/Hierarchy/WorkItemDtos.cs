using System;
using System.ComponentModel.DataAnnotations;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Hierarchy;

public class WorkItemDto : FullAuditedEntityDto<Guid>
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? OwnerId { get; set; }
    public Guid ProjectId { get; set; }
    public Guid ModuleId { get; set; }
    public Guid? ParentWorkItemId { get; set; }
    public WorkItemType Type { get; set; }
    public WorkItemStatus Status { get; set; }
    public WorkItemPriority Priority { get; set; }
    public WorkItemSeverity Severity { get; set; }
    public decimal? StoryPoints { get; set; }
    public int? OriginalEstimateMinutes { get; set; }
    public int? RemainingEstimateMinutes { get; set; }
    public int? TimeSpentMinutes { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? DueDate { get; set; }
    public Guid? AssigneeId { get; set; }
    public Guid? SprintId { get; set; }
    public Guid? ReleaseId { get; set; }
    public Guid? MilestoneId { get; set; }
    public int Order { get; set; }
    public string? ExternalCode { get; set; }
    public string? AcceptanceCriteria { get; set; }
}

public class CreateUpdateWorkItemDto
{
    [Required]
    public Guid ProjectId { get; set; }

    [Required]
    public Guid ModuleId { get; set; }

    public Guid? ParentWorkItemId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? Description { get; set; }

    public Guid? OwnerId { get; set; }

    public WorkItemType Type { get; set; } = WorkItemType.Task;

    public WorkItemStatus Status { get; set; } = WorkItemStatus.Backlog;

    public WorkItemPriority Priority { get; set; } = WorkItemPriority.Medium;

    public WorkItemSeverity Severity { get; set; } = WorkItemSeverity.None;

    [Range(0, 100000)]
    public decimal? StoryPoints { get; set; }

    [Range(0, int.MaxValue)]
    public int? OriginalEstimateMinutes { get; set; }

    [Range(0, int.MaxValue)]
    public int? RemainingEstimateMinutes { get; set; }

    [Range(0, int.MaxValue)]
    public int? TimeSpentMinutes { get; set; }

    public DateTime? StartDate { get; set; }
    public DateTime? DueDate { get; set; }

    public Guid? AssigneeId { get; set; }
    public Guid? SprintId { get; set; }
    public Guid? ReleaseId { get; set; }
    public Guid? MilestoneId { get; set; }

    [Range(0, int.MaxValue)]
    public int Order { get; set; }

    [StringLength(DevTrackerFieldLengths.CodeMax)]
    public string? ExternalCode { get; set; }

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? AcceptanceCriteria { get; set; }
}

public class GetWorkItemListInput : PagedAndSortedResultRequestDto
{
    public Guid? ProjectId { get; set; }
    public Guid? ModuleId { get; set; }
    public Guid? ParentWorkItemId { get; set; }
    public Guid? AssigneeId { get; set; }
    public Guid? SprintId { get; set; }
    public WorkItemType? Type { get; set; }
    public WorkItemStatus? Status { get; set; }
    public WorkItemPriority? Priority { get; set; }
    public string? Filter { get; set; }
}
