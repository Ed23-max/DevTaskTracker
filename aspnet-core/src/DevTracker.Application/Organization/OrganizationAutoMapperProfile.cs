using AutoMapper;
using DevTracker.Organization.Departments;
using DevTracker.Organization.Invitations;
using DevTracker.Organization.MemberProfiles;
using DevTracker.Organization.ProjectMemberships;
using DevTracker.Organization.Teams;

namespace DevTracker.Organization;

public class OrganizationAutoMapperProfile : Profile
{
    public OrganizationAutoMapperProfile()
    {
        CreateMap<Department, DepartmentDto>();

        CreateMap<Team, TeamDto>();
        CreateMap<TeamMember, TeamMemberDto>();

        CreateMap<ProjectMembership, ProjectMembershipDto>();

        CreateMap<Invitation, InvitationDto>();

        CreateMap<MemberProfile, MemberProfileDto>();
        CreateMap<MemberSkill, MemberSkillDto>();
    }
}
