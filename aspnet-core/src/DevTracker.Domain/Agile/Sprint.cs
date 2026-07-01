using System;
using DevTracker.Common;
using DevTracker.Enums;
using Volo.Abp;

namespace DevTracker.Agile;

/// <summary>
/// A time-boxed iteration belonging to a project. Tracks its schedule, the point
/// commitment the team made, and its lifecycle status. Work items reference a sprint
/// by <see cref="Guid"/> id (cross-aggregate reference).
/// </summary>
public class Sprint : DevTrackerAggregateRoot
{
    /// <summary>The project this sprint belongs to (cross-aggregate reference by id).</summary>
    public virtual Guid ProjectId { get; protected set; }

    /// <summary>When the iteration is scheduled to start.</summary>
    public virtual DateTime? StartDate { get; protected set; }

    /// <summary>When the iteration is scheduled to end.</summary>
    public virtual DateTime? EndDate { get; protected set; }

    /// <summary>Lifecycle status of the sprint.</summary>
    public virtual SprintStatus Status { get; protected set; }

    /// <summary>Short free-text sprint goal.</summary>
    public virtual string? Goal { get; protected set; }

    /// <summary>Story points the team committed to for this sprint.</summary>
    public virtual decimal? CommittedPoints { get; protected set; }

    /// <summary>Ordering of the sprint within its project's backlog of iterations.</summary>
    public virtual int Order { get; protected set; }

    protected Sprint()
    {
    }

    public Sprint(
        Guid id,
        Guid projectId,
        string title,
        int order,
        DateTime? startDate = null,
        DateTime? endDate = null,
        string? goal = null,
        decimal? committedPoints = null)
        : base(id)
    {
        ProjectId = projectId;
        Status = SprintStatus.Planned;
        SetDetails(title, order, startDate, endDate, goal, committedPoints);
    }

    /// <summary>
    /// Updates the editable planning details of the sprint. Status transitions are
    /// handled exclusively by <see cref="Start"/> / <see cref="Complete"/>.
    /// </summary>
    public Sprint SetDetails(
        string title,
        int order,
        DateTime? startDate,
        DateTime? endDate,
        string? goal,
        decimal? committedPoints)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);

        if (startDate.HasValue && endDate.HasValue && endDate.Value < startDate.Value)
        {
            throw new BusinessException("DevTracker:Agile:SprintEndBeforeStart")
                .WithData("StartDate", startDate.Value)
                .WithData("EndDate", endDate.Value);
        }

        if (committedPoints.HasValue && committedPoints.Value < 0)
        {
            throw new BusinessException("DevTracker:Agile:SprintNegativeCommittedPoints");
        }

        StartDate = startDate;
        EndDate = endDate;
        Goal = goal;
        CommittedPoints = committedPoints;
        Order = order;
        return this;
    }

    /// <summary>
    /// Moves a planned sprint into the active state. Requires the sprint to be
    /// <see cref="SprintStatus.Planned"/>.
    /// </summary>
    public Sprint Start()
    {
        if (Status != SprintStatus.Planned)
        {
            throw new BusinessException("DevTracker:Agile:SprintNotPlanned")
                .WithData("Status", Status);
        }

        Status = SprintStatus.Active;
        StartDate ??= DateTime.UtcNow;
        return this;
    }

    /// <summary>
    /// Closes out an active sprint. Requires the sprint to be <see cref="SprintStatus.Active"/>.
    /// </summary>
    public Sprint Complete()
    {
        if (Status != SprintStatus.Active)
        {
            throw new BusinessException("DevTracker:Agile:SprintNotActive")
                .WithData("Status", Status);
        }

        Status = SprintStatus.Completed;
        EndDate ??= DateTime.UtcNow;
        return this;
    }
}
