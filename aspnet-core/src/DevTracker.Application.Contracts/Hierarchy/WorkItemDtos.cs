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

    // Estimate negotiation.
    public int? ProposedEstimateMinutes { get; set; }
    public Guid? ProposedBy { get; set; }
    public DateTime? ProposedAt { get; set; }
    public int? AgreedEstimateMinutes { get; set; }
    public Guid? AgreedBy { get; set; }
    public DateTime? AgreedAt { get; set; }

    // Two-sided completion.
    public bool DeveloperComplete { get; set; }
    public DateTime? DeveloperCompletedAt { get; set; }
    public Guid? DeveloperCompletedBy { get; set; }
    public bool QaVerified { get; set; }
    public DateTime? QaVerifiedAt { get; set; }
    public Guid? QaVerifiedBy { get; set; }
    public bool PoSignedOff { get; set; }
    public DateTime? PoSignedOffAt { get; set; }
    public Guid? PoSignedOffBy { get; set; }

    public bool ClientVisible { get; set; }
    public DateTime? LastPushedAt { get; set; }
}

public class QaFeedbackDto
{
    public Guid Id { get; set; }
    public Guid WorkItemId { get; set; }
    public Guid AuthorId { get; set; }
    public string Text { get; set; } = string.Empty;
    public bool Resolved { get; set; }
    public DateTime CreationTime { get; set; }
}

public class QaRejectInput
{
    [Required]
    [StringLength(DevTrackerFieldLengths.CommentMax)]
    public string Feedback { get; set; } = string.Empty;
}

public class EstimateInput
{
    [Range(0, int.MaxValue)]
    public int Minutes { get; set; }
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

    public WorkItemStatus Status { get; set; } = WorkItemStatus.Assigned;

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
