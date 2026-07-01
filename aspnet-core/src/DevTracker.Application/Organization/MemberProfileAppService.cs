using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Organization.MemberProfiles;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Organization;

[Authorize(OrganizationPermissions.MemberProfiles.Default)]
public class MemberProfileAppService :
    ReadOnlyAppService<
        MemberProfile,
        MemberProfileDto,
        Guid,
        PagedAndSortedResultRequestDto>,
    IMemberProfileAppService
{
    private readonly IRepository<MemberProfile, Guid> _profileRepository;
    private readonly IRepository<ProjectMembership, Guid> _projectMembershipRepository;

    public MemberProfileAppService(
        IRepository<MemberProfile, Guid> profileRepository,
        IRepository<ProjectMembership, Guid> projectMembershipRepository)
        : base(profileRepository)
    {
        _profileRepository = profileRepository;
        _projectMembershipRepository = projectMembershipRepository;
        GetPolicyName = OrganizationPermissions.MemberProfiles.Default;
        GetListPolicyName = OrganizationPermissions.MemberProfiles.Default;
    }

    [Authorize(OrganizationPermissions.MemberProfiles.Update)]
    public async Task<MemberProfileDto> UpsertAsync(CreateUpdateMemberProfileDto input)
    {
        var profile = await _profileRepository.FindAsync(x => x.UserId == input.UserId);
        if (profile == null)
        {
            profile = new MemberProfile(
                GuidGenerator.Create(),
                input.UserId,
                input.Headline,
                input.TimeZone,
                input.WeeklyCapacityHours,
                input.Availability);
            await _profileRepository.InsertAsync(profile, autoSave: true);
        }
        else
        {
            profile.SetDetails(input.Headline, input.TimeZone, input.WeeklyCapacityHours, input.Availability);
            await _profileRepository.UpdateAsync(profile, autoSave: true);
        }

        return ObjectMapper.Map<MemberProfile, MemberProfileDto>(profile);
    }

    public async Task<MemberProfileDto> GetByUserAsync(Guid userId)
    {
        var profile = await GetProfileByUserAsync(userId);
        return ObjectMapper.Map<MemberProfile, MemberProfileDto>(profile);
    }

    [Authorize(OrganizationPermissions.MemberProfiles.ManageSkills)]
    public async Task<MemberSkillDto> AddSkillAsync(Guid userId, AddMemberSkillDto input)
    {
        var profile = await GetProfileByUserAsync(userId);
        var skill = profile.AddSkill(GuidGenerator.Create(), input.Name, input.Level);
        await _profileRepository.UpdateAsync(profile, autoSave: true);
        return ObjectMapper.Map<MemberSkill, MemberSkillDto>(skill);
    }

    [Authorize(OrganizationPermissions.MemberProfiles.ManageSkills)]
    public async Task RemoveSkillAsync(Guid userId, Guid skillId)
    {
        var profile = await GetProfileByUserAsync(userId);
        profile.RemoveSkill(skillId);
        await _profileRepository.UpdateAsync(profile, autoSave: true);
    }

    public async Task<MemberWorkloadDto> GetWorkloadAsync(Guid userId)
    {
        var profile = await GetProfileByUserAsync(userId);

        var assignedProjectCount = await _projectMembershipRepository.CountAsync(x => x.UserId == userId);

        return new MemberWorkloadDto
        {
            UserId = userId,
            WeeklyCapacityHours = profile.WeeklyCapacityHours,
            Availability = profile.Availability,
            AssignedProjectCount = (int)assignedProjectCount
        };
    }

    private async Task<MemberProfile> GetProfileByUserAsync(Guid userId)
    {
        var queryable = await _profileRepository.WithDetailsAsync(x => x.Skills);
        var profile = await AsyncExecuter.FirstOrDefaultAsync(queryable.Where(x => x.UserId == userId));
        if (profile == null)
        {
            throw new EntityNotFoundException(typeof(MemberProfile));
        }

        return profile;
    }
}
