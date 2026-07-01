using System;
using Volo.Abp;
using Volo.Abp.Domain.Entities;

namespace DevTracker.Agile;

/// <summary>
/// A measurable key result belonging to a <see cref="Goal"/>. Child entity of the
/// Goal aggregate.
/// </summary>
public class Objective : Entity<Guid>
{
    /// <summary>The goal this objective belongs to.</summary>
    public virtual Guid GoalId { get; protected set; }

    /// <summary>Title/description of the objective.</summary>
    public virtual string Title { get; protected set; } = string.Empty;

    /// <summary>Completion percentage, 0-100.</summary>
    public virtual decimal ProgressPercent { get; protected set; }

    protected Objective()
    {
    }

    public Objective(Guid id, Guid goalId, string title, decimal progressPercent = 0m)
        : base(id)
    {
        GoalId = goalId;
        SetDetails(title, progressPercent);
    }

    public Objective SetDetails(string title, decimal progressPercent)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);

        if (progressPercent < 0m || progressPercent > 100m)
        {
            throw new BusinessException("DevTracker:Agile:ObjectiveProgressOutOfRange")
                .WithData("ProgressPercent", progressPercent);
        }

        ProgressPercent = progressPercent;
        return this;
    }
}
