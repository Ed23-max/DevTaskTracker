using System;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Access;

/// <summary>A domain security audit record (see <c>PermissionAuditLog</c>).</summary>
public class PermissionAuditLogDto : EntityDto<Guid>
{
    public Guid? TenantId { get; set; }

    public Guid? ActorUserId { get; set; }

    public string Action { get; set; } = string.Empty;

    public string TargetType { get; set; } = string.Empty;

    public string? TargetId { get; set; }

    public string? DataJson { get; set; }

    public DateTime Timestamp { get; set; }

    public DateTime CreationTime { get; set; }
}
