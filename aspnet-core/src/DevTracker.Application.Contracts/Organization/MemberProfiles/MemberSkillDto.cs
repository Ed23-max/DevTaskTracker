using System;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Organization.MemberProfiles;

public class MemberSkillDto : EntityDto<Guid>
{
    public Guid MemberProfileId { get; set; }

    public string Name { get; set; } = string.Empty;

    public int Level { get; set; }
}
