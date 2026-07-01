using System;
using System.Collections.Generic;
using System.Linq;
using DevTracker.Common;
using Volo.Abp;

namespace DevTracker.Organization;

/// <summary>
/// A team of users, optionally owned by a <see cref="Department"/>. Teams own their
/// <see cref="Members"/> collection; membership invariants (uniqueness of a user per
/// team) are enforced by the aggregate.
/// </summary>
public class Team : DevTrackerAggregateRoot
{
    /// <summary>Owning department (null for a stand-alone team).</summary>
    public virtual Guid? DepartmentId { get; protected set; }

    /// <summary>Members of this team. Mutated only through <see cref="AddMember"/>/<see cref="RemoveMember"/>.</summary>
    public virtual ICollection<TeamMember> Members { get; protected set; }

    protected Team()
    {
        Members = new List<TeamMember>();
    }

    public Team(Guid id, string title, Guid? departmentId = null)
        : base(id)
    {
        SetTitle(title);
        DepartmentId = departmentId;
        Members = new List<TeamMember>();
    }

    public void SetTitle(string title)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
    }

    public void SetDepartment(Guid? departmentId)
    {
        DepartmentId = departmentId;
    }

    /// <summary>Adds a user to the team, enforcing one membership per user.</summary>
    public TeamMember AddMember(Guid teamMemberId, Guid userId, string roleInTeam)
    {
        if (Members.Any(m => m.UserId == userId))
        {
            throw new BusinessException(OrganizationDomainErrorCodes.DuplicateTeamMember)
                .WithData("UserId", userId);
        }

        var member = new TeamMember(teamMemberId, Id, userId, roleInTeam);
        Members.Add(member);
        return member;
    }

    /// <summary>Removes a user from the team.</summary>
    public void RemoveMember(Guid userId)
    {
        var member = Members.FirstOrDefault(m => m.UserId == userId);
        if (member == null)
        {
            throw new BusinessException(OrganizationDomainErrorCodes.TeamMemberNotFound)
                .WithData("UserId", userId);
        }

        Members.Remove(member);
    }
}
