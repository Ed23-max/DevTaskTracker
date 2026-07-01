using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace DevTracker.Organization.Teams;

public interface ITeamAppService :
    ICrudAppService<
        TeamDto,
        Guid,
        PagedAndSortedResultRequestDto,
        CreateUpdateTeamDto>
{
    Task<TeamMemberDto> AddMemberAsync(Guid id, AddTeamMemberDto input);

    Task RemoveMemberAsync(Guid id, Guid userId);
}
