using System;
using System.Threading.Tasks;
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
    public ProjectMembershipAppService(IRepository<ProjectMembership, Guid> repository)
        : base(repository)
    {
        GetPolicyName = OrganizationPermissions.ProjectMemberships.Default;
        GetListPolicyName = OrganizationPermissions.ProjectMemberships.Default;
        CreatePolicyName = OrganizationPermissions.ProjectMemberships.Create;
        UpdatePolicyName = OrganizationPermissions.ProjectMemberships.Assign;
        DeletePolicyName = OrganizationPermissions.ProjectMemberships.Delete;
    }

    protected override async Task<ProjectMembership> MapToEntityAsync(CreateUpdateProjectMembershipDto createInput)
    {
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
