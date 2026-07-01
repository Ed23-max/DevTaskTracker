using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.Application.Services;

namespace DevTracker.Access;

/// <summary>
/// Resource-scoped authorization (roles.md "Project Scope"): a role may be granted over a
/// single resource instance (e.g. a Tech Lead over Project A only). Server-side checks must
/// always use <see cref="IsInResourceRoleAsync"/> rather than relying on UI restrictions.
/// </summary>
public interface IResourceAuthorizationService : IApplicationService
{
    /// <summary>
    /// Returns true if the user holds the given scope-role over the given resource instance.
    /// </summary>
    Task<bool> IsInResourceRoleAsync(Guid userId, string resourceType, Guid resourceId, string scopeRole);

    /// <summary>Grants a resource-scoped role. Idempotent. Requires AssignResourceRole.</summary>
    Task<ResourceMemberDto> GrantAsync(GrantResourceRoleInput input);

    /// <summary>Revokes a resource-scoped role if present. Requires AssignResourceRole.</summary>
    Task RevokeAsync(GrantResourceRoleInput input);

    /// <summary>Lists all scoped-role grants for a resource. Requires ViewResourceMembers.</summary>
    Task<List<ResourceMemberDto>> GetForResourceAsync(string resourceType, Guid resourceId);
}
