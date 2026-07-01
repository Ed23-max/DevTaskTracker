using System;
using Volo.Abp;
using Volo.Abp.Domain.Entities;

namespace DevTracker.Organization;

/// <summary>
/// A named skill with a proficiency level (1-5). Owned child entity of a
/// <see cref="MemberProfile"/>; a skill name is unique within a profile.
/// </summary>
public class MemberSkill : Entity<Guid>
{
    public const int MinLevel = 1;
    public const int MaxLevel = 5;

    public virtual Guid MemberProfileId { get; protected set; }

    public virtual string Name { get; protected set; } = string.Empty;

    /// <summary>Proficiency level, 1 (novice) to 5 (expert).</summary>
    public virtual int Level { get; protected set; }

    protected MemberSkill()
    {
    }

    public MemberSkill(Guid id, Guid memberProfileId, string name, int level)
        : base(id)
    {
        MemberProfileId = memberProfileId;
        SetName(name);
        SetLevel(level);
    }

    public void SetName(string name)
    {
        Name = Check.NotNullOrWhiteSpace(name, nameof(name), DevTrackerFieldLengths.NameMax);
    }

    public void SetLevel(int level)
    {
        if (level < MinLevel || level > MaxLevel)
        {
            throw new ArgumentException($"Skill level must be between {MinLevel} and {MaxLevel}.", nameof(level));
        }

        Level = level;
    }
}
