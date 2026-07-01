using System;
using System.Collections.Generic;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Organization.MemberProfiles;

public class MemberProfileDto : FullAuditedEntityDto<Guid>
{
    public Guid UserId { get; set; }

    public string? Headline { get; set; }

    public string? TimeZone { get; set; }

    public decimal WeeklyCapacityHours { get; set; }

    public AvailabilityStatus Availability { get; set; }

    public List<MemberSkillDto> Skills { get; set; } = new();
}
