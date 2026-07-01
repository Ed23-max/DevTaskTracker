using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Engagement.Walkthroughs;

/// <summary>Read model for a scheduled walkthrough plus its recorded session notes.</summary>
public class WalkthroughDto : FullAuditedEntityDto<Guid>
{
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid BuilderId { get; set; }
    public Guid? ProjectId { get; set; }
    public Guid? ProcessId { get; set; }
    public string Cadence { get; set; } = string.Empty;
    public DateTime? NextSessionAt { get; set; }
    public int DurationMinutes { get; set; }
    public List<WalkthroughNoteDto> Notes { get; set; } = new();
}

/// <summary>Read model for a single recorded walkthrough session.</summary>
public class WalkthroughNoteDto : EntityDto<Guid>
{
    public Guid WalkthroughId { get; set; }
    public DateTime SessionDate { get; set; }
    public string Notes { get; set; } = string.Empty;
    public string? Outcome { get; set; }
    public Guid AuthorId { get; set; }
}

/// <summary>Create/update payload for scheduling a walkthrough.</summary>
public class CreateUpdateWalkthroughDto
{
    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? Description { get; set; }

    [Required]
    public Guid BuilderId { get; set; }

    public Guid? ProjectId { get; set; }

    public Guid? ProcessId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string Cadence { get; set; } = "Weekly";

    public DateTime? NextSessionAt { get; set; }

    [Range(1, 480)]
    public int DurationMinutes { get; set; } = 30;
}

/// <summary>Payload for recording a held session against a walkthrough.</summary>
public class AddWalkthroughNoteDto
{
    [Required]
    public DateTime SessionDate { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string Notes { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? Outcome { get; set; }
}

/// <summary>List filter: narrow walkthroughs by the builder under review and/or project.</summary>
public class GetWalkthroughListInput : PagedAndSortedResultRequestDto
{
    public Guid? BuilderId { get; set; }
    public Guid? ProjectId { get; set; }
}
