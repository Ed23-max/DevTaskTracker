using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Templates;

/// <summary>Read model for a process template, including its full breakdown tree.</summary>
public class ProcessTemplateDto : FullAuditedEntityDto<Guid>
{
    public string Name { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? SourceProjectId { get; set; }
    public Guid? OwnerId { get; set; }

    /// <summary>Total number of nodes (modules + work items) in the template.</summary>
    public int ItemCount { get; set; }

    /// <summary>Flat, ordered list of breakdown nodes. Roots (null parent) are modules.</summary>
    public List<ProcessTemplateItemDto> Items { get; set; } = new();
}

/// <summary>A single node in a template's breakdown tree.</summary>
public class ProcessTemplateItemDto : EntityDto<Guid>
{
    public Guid TemplateId { get; set; }
    public Guid? ParentItemId { get; set; }
    public string Title { get; set; } = string.Empty;
    public WorkItemType Type { get; set; }
    public int Order { get; set; }
    public decimal? StoryPoints { get; set; }
    public int? EstimateMinutes { get; set; }
}

/// <summary>Create/update the template's own metadata (the tree is captured via CreateFromProcess).</summary>
public class CreateUpdateProcessTemplateDto
{
    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Name { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? Description { get; set; }

    public Guid? SourceProjectId { get; set; }

    public Guid? OwnerId { get; set; }
}

public class GetProcessTemplateListInput : PagedAndSortedResultRequestDto
{
    public Guid? SourceProjectId { get; set; }
    public string? Filter { get; set; }
}

/// <summary>Input for snapshotting an existing process into a new template.</summary>
public class CreateFromProcessInput
{
    [Required]
    public Guid ProcessId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Name { get; set; } = string.Empty;
}

/// <summary>Input for deep-copying a template's structure onto a target project.</summary>
public class InstantiateTemplateInput
{
    [Required]
    public Guid TemplateId { get; set; }

    [Required]
    public Guid ProjectId { get; set; }
}

/// <summary>Result of an instantiation: the created process and how much structure was copied.</summary>
public class ProcessInstantiationResultDto
{
    public Guid ProcessId { get; set; }
    public int ModuleCount { get; set; }
    public int WorkItemCount { get; set; }
}
