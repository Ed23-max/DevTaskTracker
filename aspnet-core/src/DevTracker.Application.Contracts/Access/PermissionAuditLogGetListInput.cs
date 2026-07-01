using System;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Access;

/// <summary>Paged/filtered query for the domain security audit log.</summary>
public class PermissionAuditLogGetListInput : PagedAndSortedResultRequestDto
{
    /// <summary>Optional exact-match filter on the recorded action.</summary>
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string? Action { get; set; }

    /// <summary>Optional filter on the acting user.</summary>
    public Guid? ActorUserId { get; set; }
}
