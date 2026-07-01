using System;
using System.Collections.Generic;
using System.Linq;
using DevTracker.Common;
using DevTracker.Enums;
using Volo.Abp;

namespace DevTracker.Agile;

/// <summary>
/// A goal / OKR. May be scoped to a project or be organisation-wide (null ProjectId).
/// Owns a set of measurable <see cref="Objective"/> key results.
/// </summary>
public class Goal : DevTrackerAggregateRoot
{
    /// <summary>The project this goal belongs to, or null for an organisation-wide goal.</summary>
    public virtual Guid? ProjectId { get; protected set; }

    /// <summary>Health of the goal relative to its target.</summary>
    public virtual GoalStatus Status { get; protected set; }

    /// <summary>Date by which the goal is meant to be achieved.</summary>
    public virtual DateTime? TargetDate { get; protected set; }

    /// <summary>Key results belonging to this goal.</summary>
    public virtual List<Objective> Objectives { get; protected set; }

    protected Goal()
    {
        Objectives = new List<Objective>();
    }

    public Goal(
        Guid id,
        string title,
        Guid? projectId = null,
        GoalStatus status = GoalStatus.OnTrack,
        DateTime? targetDate = null)
        : base(id)
    {
        ProjectId = projectId;
        Objectives = new List<Objective>();
        SetDetails(title, status, targetDate);
    }

    public Goal SetDetails(string title, GoalStatus status, DateTime? targetDate)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
        Status = status;
        TargetDate = targetDate;
        return this;
    }

    public Objective AddObjective(Guid id, string title, decimal progressPercent = 0m)
    {
        if (Objectives.Any(o => o.Id == id))
        {
            throw new BusinessException("DevTracker:Agile:DuplicateObjective").WithData("Id", id);
        }

        var objective = new Objective(id, Id, title, progressPercent);
        Objectives.Add(objective);
        return objective;
    }

    public void ClearObjectives()
    {
        Objectives.Clear();
    }
}
