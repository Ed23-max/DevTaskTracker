using System;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Organization.Teams;

public class TeamMemberDto : EntityDto<Guid>
{
    public Guid TeamId { get; set; }

    public Guid UserId { get; set; }

    public string RoleInTeam { get; set; } = string.Empty;
}
