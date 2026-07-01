using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace DevTracker.Organization.MemberProfiles;

public interface IMemberProfileAppService :
    IReadOnlyAppService<
        MemberProfileDto,
        Guid,
        PagedAndSortedResultRequestDto>
{
    /// <summary>Creates or updates the profile for the given user (upsert by UserId).</summary>
    Task<MemberProfileDto> UpsertAsync(CreateUpdateMemberProfileDto input);

    Task<MemberProfileDto> GetByUserAsync(Guid userId);

    Task<MemberSkillDto> AddSkillAsync(Guid userId, AddMemberSkillDto input);

    Task RemoveSkillAsync(Guid userId, Guid skillId);

    Task<MemberWorkloadDto> GetWorkloadAsync(Guid userId);
}
