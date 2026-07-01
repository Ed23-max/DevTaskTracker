using System;
using Volo.Abp;
using Volo.Abp.Domain.Entities;

namespace DevTracker.Organization;

/// <summary>
/// Membership of a user in a <see cref="Team"/>. Owned child entity of the
/// <see cref="Team"/> aggregate; a user may appear at most once per team.
/// </summary>
public class TeamMember : Entity<Guid>
{
    public virtual Guid TeamId { get; protected set; }

    /// <summary>ABP Identity user id. Referenced by id only (no navigation).</summary>
    public virtual Guid UserId { get; protected set; }

    /// <summary>The role the user plays within this team (e.g. "Lead", "Developer").</summary>
    public virtual string RoleInTeam { get; protected set; } = string.Empty;

    protected TeamMember()
    {
    }

    public TeamMember(Guid id, Guid teamId, Guid userId, string roleInTeam)
        : base(id)
    {
        TeamId = teamId;
        UserId = userId;
        SetRole(roleInTeam);
    }

    public void SetRole(string roleInTeam)
    {
        RoleInTeam = Check.NotNullOrWhiteSpace(roleInTeam, nameof(roleInTeam), DevTrackerFieldLengths.NameMax);
    }
}
