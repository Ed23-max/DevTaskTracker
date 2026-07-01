using System;
using System.ComponentModel.DataAnnotations;

namespace DevTracker.Engagement.Standups;

/// <summary>
/// Input for submitting today's standup. The standup is upserted for
/// (ProjectId, current user, today's date) — resubmitting replaces the content.
/// </summary>
public class SubmitStandupDto
{
    [Required]
    public Guid ProjectId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string Yesterday { get; set; } = string.Empty;

    [Required]
    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string Today { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? Blockers { get; set; }
}
