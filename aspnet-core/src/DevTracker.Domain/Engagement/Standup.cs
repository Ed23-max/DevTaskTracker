using System;
using DevTracker.Common;

namespace DevTracker.Engagement;

/// <summary>
/// A daily standup entry submitted by a single user for a single project on a given day.
/// One entry is unique per (ProjectId, UserId, Date). The three narrative fields capture the
/// classic standup ritual: what was done yesterday, what is planned today, and any blockers.
/// </summary>
public class Standup : DevTrackerAggregateRoot
{
    /// <summary>Project this standup belongs to. Cross-aggregate reference by id only.</summary>
    public virtual Guid ProjectId { get; protected set; }

    /// <summary>Author of the standup. Cross-aggregate reference by id only.</summary>
    public virtual Guid UserId { get; protected set; }

    /// <summary>The calendar day this standup covers (stored as a date, time component ignored).</summary>
    public virtual DateTime Date { get; protected set; }

    /// <summary>What the user completed on the previous working day.</summary>
    public virtual string Yesterday { get; protected set; } = string.Empty;

    /// <summary>What the user plans to work on today.</summary>
    public virtual string Today { get; protected set; } = string.Empty;

    /// <summary>Impediments preventing progress, if any.</summary>
    public virtual string? Blockers { get; protected set; }

    protected Standup()
    {
    }

    public Standup(
        Guid id,
        Guid projectId,
        Guid userId,
        DateTime date,
        string yesterday,
        string today,
        string? blockers = null)
        : base(id)
    {
        ProjectId = projectId;
        UserId = userId;
        Date = date.Date;
        SetContent(yesterday, today, blockers);
    }

    /// <summary>Replaces the narrative content of this standup (used by upsert on resubmission).</summary>
    public Standup SetContent(string yesterday, string today, string? blockers)
    {
        Yesterday = yesterday ?? string.Empty;
        Today = today ?? string.Empty;
        Blockers = blockers;
        return this;
    }
}
