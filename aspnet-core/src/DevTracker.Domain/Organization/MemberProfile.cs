using System;
using System.Collections.Generic;
using System.Linq;
using DevTracker.Common;
using DevTracker.Enums;
using Volo.Abp;

namespace DevTracker.Organization;

/// <summary>
/// A member's professional profile: their availability, weekly capacity and skills.
/// One profile exists per user (<see cref="UserId"/> is unique). Owns the
/// <see cref="Skills"/> collection.
/// </summary>
public class MemberProfile : DevTrackerAggregateRoot
{
    /// <summary>ABP Identity user id this profile belongs to (unique).</summary>
    public virtual Guid UserId { get; protected set; }

    /// <summary>Short professional headline / tagline.</summary>
    public virtual string? Headline { get; protected set; }

    /// <summary>IANA/Windows time-zone identifier the member works in.</summary>
    public virtual string? TimeZone { get; protected set; }

    /// <summary>Hours per week the member can commit to work.</summary>
    public virtual decimal WeeklyCapacityHours { get; protected set; }

    public virtual AvailabilityStatus Availability { get; protected set; }

    /// <summary>The member's skills. Mutated only through <see cref="AddSkill"/>/<see cref="RemoveSkill"/>.</summary>
    public virtual ICollection<MemberSkill> Skills { get; protected set; }

    protected MemberProfile()
    {
        Skills = new List<MemberSkill>();
    }

    public MemberProfile(
        Guid id,
        Guid userId,
        string? headline = null,
        string? timeZone = null,
        decimal weeklyCapacityHours = 0m,
        AvailabilityStatus availability = AvailabilityStatus.Available)
        : base(id)
    {
        UserId = userId;
        Skills = new List<MemberSkill>();
        SetDetails(headline, timeZone, weeklyCapacityHours, availability);
    }

    public void SetDetails(
        string? headline,
        string? timeZone,
        decimal weeklyCapacityHours,
        AvailabilityStatus availability)
    {
        Headline = Check.Length(headline, nameof(headline), DevTrackerFieldLengths.ShortTextMax);
        TimeZone = Check.Length(timeZone, nameof(timeZone), DevTrackerFieldLengths.NameMax);

        if (weeklyCapacityHours < 0m)
        {
            throw new ArgumentException("Weekly capacity hours cannot be negative.", nameof(weeklyCapacityHours));
        }

        WeeklyCapacityHours = weeklyCapacityHours;
        Availability = availability;
    }

    /// <summary>Adds a skill, enforcing skill-name uniqueness within the profile.</summary>
    public MemberSkill AddSkill(Guid skillId, string name, int level)
    {
        if (Skills.Any(s => string.Equals(s.Name, name, StringComparison.OrdinalIgnoreCase)))
        {
            throw new BusinessException(OrganizationDomainErrorCodes.DuplicateSkill)
                .WithData("Name", name);
        }

        var skill = new MemberSkill(skillId, Id, name, level);
        Skills.Add(skill);
        return skill;
    }

    /// <summary>Removes a skill by its id.</summary>
    public void RemoveSkill(Guid skillId)
    {
        var skill = Skills.FirstOrDefault(s => s.Id == skillId);
        if (skill == null)
        {
            throw new BusinessException(OrganizationDomainErrorCodes.SkillNotFound)
                .WithData("SkillId", skillId);
        }

        Skills.Remove(skill);
    }
}
