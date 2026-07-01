using System;
using System.ComponentModel.DataAnnotations;

namespace DevTracker.Access;

/// <summary>Input describing a single resource-scoped role grant to create or revoke.</summary>
public class GrantResourceRoleInput
{
    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string ResourceType { get; set; } = string.Empty;

    [Required]
    public Guid ResourceId { get; set; }

    [Required]
    public Guid UserId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string ScopeRole { get; set; } = string.Empty;
}
