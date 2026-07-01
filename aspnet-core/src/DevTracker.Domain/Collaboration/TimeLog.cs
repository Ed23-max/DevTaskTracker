using System;
using DevTracker.Common;
using Volo.Abp;

namespace DevTracker.Collaboration;

/// <summary>
/// A record of time a user spent working on a work item.
/// </summary>
public class TimeLog : DevTrackerAggregateRoot
{
    /// <summary>The work item the time was spent on.</summary>
    public virtual Guid WorkItemId { get; protected set; }

    /// <summary>The user who logged the time.</summary>
    public virtual Guid UserId { get; protected set; }

    /// <summary>Duration worked, in minutes.</summary>
    public virtual int Minutes { get; protected set; }

    /// <summary>The date/time the work was performed.</summary>
    public virtual DateTime WorkedOn { get; protected set; }

    /// <summary>Optional notes describing the work.</summary>
    public virtual string? Notes { get; protected set; }

    protected TimeLog()
    {
    }

    public TimeLog(
        Guid id,
        Guid workItemId,
        Guid userId,
        int minutes,
        DateTime workedOn,
        string? notes = null)
        : base(id)
    {
        WorkItemId = workItemId;
        UserId = userId;
        WorkedOn = workedOn;
        SetMinutes(minutes);
        SetNotes(notes);
    }

    public virtual TimeLog SetMinutes(int minutes)
    {
        if (minutes <= 0)
        {
            throw new ArgumentException("Logged minutes must be greater than zero.", nameof(minutes));
        }

        Minutes = minutes;
        return this;
    }

    public virtual TimeLog SetWorkedOn(DateTime workedOn)
    {
        WorkedOn = workedOn;
        return this;
    }

    public virtual TimeLog SetNotes(string? notes)
    {
        if (!string.IsNullOrWhiteSpace(notes))
        {
            Check.Length(notes, nameof(notes), DevTrackerFieldLengths.ShortTextMax);
        }

        Notes = notes;
        return this;
    }
}
