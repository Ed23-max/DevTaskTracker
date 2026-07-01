using System;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Organization.ProjectMemberships;

public class ProjectMembershipDto : FullAuditedEntityDto<Guid>
{
    public Guid ProjectId { get; set; }

    public Guid UserId { get; set; }

    public string ProjectRole { get; set; } = string.Empty;
}
