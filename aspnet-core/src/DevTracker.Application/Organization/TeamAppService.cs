using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Organization.Teams;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Organization;

[Authorize(OrganizationPermissions.Teams.Default)]
public class TeamAppService :
    CrudAppService<
        Team,
        TeamDto,
        Guid,
        PagedAndSortedResultRequestDto,
        CreateUpdateTeamDto>,
    ITeamAppService
{
    public TeamAppService(IRepository<Team, Guid> repository)
        : base(repository)
    {
        GetPolicyName = OrganizationPermissions.Teams.Default;
        GetListPolicyName = OrganizationPermissions.Teams.Default;
        CreatePolicyName = OrganizationPermissions.Teams.Create;
        UpdatePolicyName = OrganizationPermissions.Teams.Update;
        DeletePolicyName = OrganizationPermissions.Teams.Delete;
    }

    protected override Task<Team> MapToEntityAsync(CreateUpdateTeamDto createInput)
    {
        var team = new Team(GuidGenerator.Create(), createInput.Title, createInput.DepartmentId)
        {
            Description = createInput.Description
        };
        return Task.FromResult(team);
    }

    protected override Task MapToEntityAsync(CreateUpdateTeamDto updateInput, Team entity)
    {
        entity.SetTitle(updateInput.Title);
        entity.SetDepartment(updateInput.DepartmentId);
        entity.Description = updateInput.Description;
        return Task.CompletedTask;
    }

    [Authorize(OrganizationPermissions.Teams.ManageMembers)]
    public async Task<TeamMemberDto> AddMemberAsync(Guid id, AddTeamMemberDto input)
    {
        var team = await GetTeamWithMembersAsync(id);
        var member = team.AddMember(GuidGenerator.Create(), input.UserId, input.RoleInTeam);
        await Repository.UpdateAsync(team, autoSave: true);
        return ObjectMapper.Map<TeamMember, TeamMemberDto>(member);
    }

    [Authorize(OrganizationPermissions.Teams.ManageMembers)]
    public async Task RemoveMemberAsync(Guid id, Guid userId)
    {
        var team = await GetTeamWithMembersAsync(id);
        team.RemoveMember(userId);
        await Repository.UpdateAsync(team, autoSave: true);
    }

    private async Task<Team> GetTeamWithMembersAsync(Guid id)
    {
        var queryable = await Repository.WithDetailsAsync(x => x.Members);
        var team = await AsyncExecuter.FirstOrDefaultAsync(queryable.Where(x => x.Id == id));
        if (team == null)
        {
            throw new EntityNotFoundException(typeof(Team), id);
        }

        return team;
    }
}
