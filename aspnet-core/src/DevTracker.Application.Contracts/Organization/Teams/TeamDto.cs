using System;
using System.Collections.Generic;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Organization.Teams;

public class TeamDto : FullAuditedEntityDto<Guid>
{
    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public Guid? DepartmentId { get; set; }

    public Guid? OwnerId { get; set; }

    public List<TeamMemberDto> Members { get; set; } = new();
}
