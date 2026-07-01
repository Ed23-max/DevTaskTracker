using System.ComponentModel.DataAnnotations;

namespace DevTracker.Engagement.SavedFilters;

/// <summary>Input for creating or updating a saved filter.</summary>
public class CreateUpdateSavedFilterDto
{
    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string Name { get; set; } = string.Empty;

    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string EntityType { get; set; } = string.Empty;

    [Required]
    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string QueryJson { get; set; } = string.Empty;

    public bool IsShared { get; set; }
}
