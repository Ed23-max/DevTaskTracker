using System.ComponentModel.DataAnnotations;

namespace DevTracker.Access;

/// <summary>Input for creating a new custom (tenant-defined) role.</summary>
public class CreateCustomRoleInput
{
    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax, MinimumLength = 1)]
    public string Name { get; set; } = string.Empty;
}
