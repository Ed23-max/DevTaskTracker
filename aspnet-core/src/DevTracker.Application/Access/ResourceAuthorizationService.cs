using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Guids;

namespace DevTracker.Access;

/// <summary>
/// Resource-scoped authorization service (roles.md "Project Scope"). Backs
/// <see cref="ResourceMember"/> grants that narrow a role to a single resource instance.
/// </summary>
public class ResourceAuthorizationService : DevTrackerAppService, IResourceAuthorizationService
{
    private readonly IRepository<ResourceMember, Guid> _repository;
    private readonly IAuditRecorder _auditRecorder;
    private readonly IGuidGenerator _guidGenerator;

    public ResourceAuthorizationService(
        IRepository<ResourceMember, Guid> repository,
        IAuditRecorder auditRecorder,
        IGuidGenerator guidGenerator)
    {
        _repository = repository;
        _auditRecorder = auditRecorder;
        _guidGenerator = guidGenerator;
    }

    /// <summary>
    /// Server-side membership check used to enforce resource scope. Intentionally not
    /// gated behind a management permission so any context can validate a user's scope.
    /// </summary>
    public async Task<bool> IsInResourceRoleAsync(Guid userId, string resourceType, Guid resourceId, string scopeRole)
    {
        Check.NotNullOrWhiteSpace(resourceType, nameof(resourceType));
        Check.NotNullOrWhiteSpace(scopeRole, nameof(scopeRole));

        return await _repository.AnyAsync(x =>
            x.UserId == userId &&
            x.ResourceType == resourceType &&
            x.ResourceId == resourceId &&
            x.ScopeRole == scopeRole);
    }

    [Authorize(AccessPermissions.AssignResourceRole)]
    public async Task<ResourceMemberDto> GrantAsync(GrantResourceRoleInput input)
    {
        var existing = await _repository.FirstOrDefaultAsync(x =>
            x.ResourceType == input.ResourceType &&
            x.ResourceId == input.ResourceId &&
            x.UserId == input.UserId &&
            x.ScopeRole == input.ScopeRole);

        if (existing != null)
        {
            return ObjectMapper.Map<ResourceMember, ResourceMemberDto>(existing);
        }

        var member = new ResourceMember(
            _guidGenerator.Create(),
            input.ResourceType,
            input.ResourceId,
            input.UserId,
            input.ScopeRole,
            CurrentTenant.Id);

        await _repository.InsertAsync(member, autoSave: true);

        await _auditRecorder.RecordAsync(
            "ResourceRoleAssigned",
            input.ResourceType,
            input.ResourceId.ToString(),
            SerializeGrant(input));

        return ObjectMapper.Map<ResourceMember, ResourceMemberDto>(member);
    }

    [Authorize(AccessPermissions.AssignResourceRole)]
    public async Task RevokeAsync(GrantResourceRoleInput input)
    {
        var existing = await _repository.FirstOrDefaultAsync(x =>
            x.ResourceType == input.ResourceType &&
            x.ResourceId == input.ResourceId &&
            x.UserId == input.UserId &&
            x.ScopeRole == input.ScopeRole);

        if (existing == null)
        {
            return;
        }

        await _repository.DeleteAsync(existing, autoSave: true);

        await _auditRecorder.RecordAsync(
            "ResourceRoleRevoked",
            input.ResourceType,
            input.ResourceId.ToString(),
            SerializeGrant(input));
    }

    [Authorize(AccessPermissions.ViewResourceMembers)]
    public async Task<List<ResourceMemberDto>> GetForResourceAsync(string resourceType, Guid resourceId)
    {
        Check.NotNullOrWhiteSpace(resourceType, nameof(resourceType));

        var members = await _repository.GetListAsync(x =>
            x.ResourceType == resourceType &&
            x.ResourceId == resourceId);

        return ObjectMapper.Map<List<ResourceMember>, List<ResourceMemberDto>>(
            members.OrderBy(x => x.ScopeRole).ToList());
    }

    private static string SerializeGrant(GrantResourceRoleInput input)
    {
        return System.Text.Json.JsonSerializer.Serialize(new
        {
            input.ResourceType,
            input.ResourceId,
            input.UserId,
            input.ScopeRole
        });
    }
}
