using System;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Access;

/// <summary>A resource-scoped role grant (see <c>ResourceMember</c>).</summary>
public class ResourceMemberDto : EntityDto<Guid>
{
    public Guid? TenantId { get; set; }

    public string ResourceType { get; set; } = string.Empty;

    public Guid ResourceId { get; set; }

    public Guid UserId { get; set; }

    public string ScopeRole { get; set; } = string.Empty;

    public DateTime CreationTime { get; set; }
}
