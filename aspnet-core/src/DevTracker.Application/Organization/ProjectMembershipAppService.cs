using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Hierarchy;
using DevTracker.Organization.ProjectMemberships;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Organization;

[Authorize(OrganizationPermissions.ProjectMemberships.Default)]
public class ProjectMembershipAppService :
    CrudAppService<
        ProjectMembership,
        ProjectMembershipDto,
        Guid,
        PagedAndSortedResultRequestDto,
        CreateUpdateProjectMembershipDto>,
    IProjectMembershipAppService
{
    private readonly ProjectAccessGuard _accessGuard;

    public ProjectMembershipAppService(
        IRepository<ProjectMembership, Guid> repository,
        ProjectAccessGuard accessGuard)
        : base(repository)
    {
        _accessGuard = accessGuard;
        GetPolicyName = OrganizationPermissions.ProjectMemberships.Default;
        GetListPolicyName = OrganizationPermissions.ProjectMemberships.Default;
        CreatePolicyName = OrganizationPermissions.ProjectMemberships.Create;
        UpdatePolicyName = OrganizationPermissions.ProjectMemberships.Assign;
        DeletePolicyName = OrganizationPermissions.ProjectMemberships.Delete;
    }

    // A caller sees only memberships of projects they belong to (ViewAll → all). Without this a
    // scoped role could enumerate every project's roster via the unfiltered list.
    protected override async Task<IQueryable<ProjectMembership>> CreateFilteredQueryAsync(
        PagedAndSortedResultRequestDto input)
    {
        var query = await Repository.GetQueryableAsync();

        var allowed = await _accessGuard.AllowedProjectIdsOrAllAsync();
        if (allowed != null)
        {
            var allowedIds = allowed.ToList();
            query = query.Where(x => allowedIds.Contains(x.ProjectId));
        }

        return query;
    }

    protected override async Task<ProjectMembership> GetEntityByIdAsync(Guid id)
    {
        var entity = await base.GetEntityByIdAsync(id);
        await _accessGuard.EnsureProjectAsync(entity.ProjectId);
        return entity;
    }

    protected override async Task DeleteByIdAsync(Guid id)
    {
        var entity = await Repository.GetAsync(id);
        await _accessGuard.EnsureProjectAsync(entity.ProjectId);
        await base.DeleteByIdAsync(id);
    }

    protected override async Task<ProjectMembership> MapToEntityAsync(CreateUpdateProjectMembershipDto createInput)
    {
        // You may only add members to a project you belong to (ViewAll bypasses). This closes the
        // self-add-membership escalation: a scoped role can't join an arbitrary project by GUID.
        await _accessGuard.EnsureProjectAsync(createInput.ProjectId);
        await EnsureUniqueAsync(createInput.ProjectId, createInput.UserId, null);
        return new ProjectMembership(
            GuidGenerator.Create(),
            createInput.ProjectId,
            createInput.UserId,
            createInput.ProjectRole);
    }

    protected override async Task MapToEntityAsync(CreateUpdateProjectMembershipDto updateInput, ProjectMembership entity)
    {
        // ProjectId/UserId are the membership identity; only the role is mutable.
        await _accessGuard.EnsureProjectAsync(updateInput.ProjectId);
        await EnsureUniqueAsync(updateInput.ProjectId, updateInput.UserId, entity.Id);
        entity.SetRole(updateInput.ProjectRole);
    }

    private async Task EnsureUniqueAsync(Guid projectId, Guid userId, Guid? excludingId)
    {
        var duplicateCount = await Repository.CountAsync(x =>
            x.ProjectId == projectId &&
            x.UserId == userId &&
            (excludingId == null || x.Id != excludingId.Value));

        if (duplicateCount > 0)
        {
            throw new BusinessException(OrganizationDomainErrorCodes.DuplicateProjectMembership)
                .WithData("ProjectId", projectId)
                .WithData("UserId", userId);
        }
    }
}
