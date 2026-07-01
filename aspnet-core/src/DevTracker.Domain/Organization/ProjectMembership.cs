using System;
using DevTracker.Common;
using Volo.Abp;

namespace DevTracker.Organization;

/// <summary>
/// Assignment of a user to a project with a specific role. Cross-aggregate references
/// (project, user) are by <see cref="Guid"/> id only. A user is assigned to a given
/// project at most once.
/// </summary>
public class ProjectMembership : DevTrackerAggregateRoot
{
    public virtual Guid ProjectId { get; protected set; }

    /// <summary>ABP Identity user id.</summary>
    public virtual Guid UserId { get; protected set; }

    /// <summary>The role the user plays on the project (e.g. "Maintainer", "Contributor").</summary>
    public virtual string ProjectRole { get; protected set; } = string.Empty;

    protected ProjectMembership()
    {
    }

    public ProjectMembership(Guid id, Guid projectId, Guid userId, string projectRole)
        : base(id)
    {
        ProjectId = projectId;
        UserId = userId;
        SetRole(projectRole);
    }

    public void SetRole(string projectRole)
    {
        ProjectRole = Check.NotNullOrWhiteSpace(projectRole, nameof(projectRole), DevTrackerFieldLengths.NameMax);
    }
}
