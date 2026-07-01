using System;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace DevTracker.Organization.ProjectMemberships;

public interface IProjectMembershipAppService :
    ICrudAppService<
        ProjectMembershipDto,
        Guid,
        PagedAndSortedResultRequestDto,
        CreateUpdateProjectMembershipDto>
{
}
