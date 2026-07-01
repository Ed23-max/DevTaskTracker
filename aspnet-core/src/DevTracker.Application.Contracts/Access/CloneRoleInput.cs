using System.ComponentModel.DataAnnotations;

namespace DevTracker.Access;

/// <summary>Input for cloning an existing role (copying its granted permissions) into a new role.</summary>
public class CloneRoleInput
{
    /// <summary>Name of the role whose permission grants are copied.</summary>
    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax, MinimumLength = 1)]
    public string SourceName { get; set; } = string.Empty;

    /// <summary>Name of the new role to create.</summary>
    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax, MinimumLength = 1)]
    public string NewName { get; set; } = string.Empty;
}
