using System;
using System.Collections.Generic;
using System.Collections.ObjectModel;
using DevTracker.Common;
using Volo.Abp;

namespace DevTracker.Engagement.Walkthroughs;

/// <summary>
/// A recurring, per-builder review session (~30 minutes) in which a builder's work is walked
/// through against a specific project and/or process. Distinct from the daily <c>Standup</c>:
/// a walkthrough is a scheduled, cadenced coaching/review ritual that accumulates
/// <see cref="WalkthroughNote"/> records (notes + outcomes) over time.
///
/// Cross-aggregate references (the builder being reviewed, the project, the process) are held
/// by <see cref="Guid"/> id only, per the DDD boundary conventions of this codebase. The
/// session headline reuses the shared <see cref="DevTrackerAggregateRoot.Title"/>.
/// </summary>
public class Walkthrough : DevTrackerAggregateRoot
{
    /// <summary>The builder (developer) whose work is being reviewed. Reference by id only.</summary>
    public virtual Guid BuilderId { get; protected set; }

    /// <summary>Optional project this walkthrough is anchored to. Reference by id only.</summary>
    public virtual Guid? ProjectId { get; protected set; }

    /// <summary>Optional process/feature this walkthrough reviews. Reference by id only.</summary>
    public virtual Guid? ProcessId { get; protected set; }

    /// <summary>Human-readable cadence label, e.g. "Weekly", "Fortnightly", "Ad-hoc".</summary>
    public virtual string Cadence { get; protected set; } = string.Empty;

    /// <summary>The next scheduled session time, if one is planned. Drives reminders.</summary>
    public virtual DateTime? NextSessionAt { get; protected set; }

    /// <summary>Planned duration of a session in minutes. Defaults to 30.</summary>
    public virtual int DurationMinutes { get; protected set; }

    /// <summary>The chronological record of held sessions (notes + outcomes).</summary>
    public virtual ICollection<WalkthroughNote> Notes { get; protected set; }

    protected Walkthrough()
    {
        Notes = new Collection<WalkthroughNote>();
    }

    public Walkthrough(
        Guid id,
        string title,
        Guid builderId,
        string cadence,
        Guid? projectId = null,
        Guid? processId = null,
        DateTime? nextSessionAt = null,
        int durationMinutes = 30)
        : base(id)
    {
        BuilderId = builderId;
        Notes = new Collection<WalkthroughNote>();
        SetTitle(title);
        SetCadence(cadence);
        SetSchedule(nextSessionAt, durationMinutes);
        ProjectId = projectId;
        ProcessId = processId;
    }

    /// <summary>Renames the walkthrough, enforcing the shared title length limit.</summary>
    public virtual Walkthrough SetTitle(string title)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
        return this;
    }

    /// <summary>Sets the cadence label (free text so cadences stay configurable).</summary>
    public virtual Walkthrough SetCadence(string cadence)
    {
        Cadence = Check.NotNullOrWhiteSpace(cadence, nameof(cadence), DevTrackerFieldLengths.NameMax);
        return this;
    }

    /// <summary>Retargets which builder/project/process this walkthrough reviews.</summary>
    public virtual Walkthrough SetTarget(Guid builderId, Guid? projectId, Guid? processId)
    {
        BuilderId = builderId;
        ProjectId = projectId;
        ProcessId = processId;
        return this;
    }

    /// <summary>Updates the next session time and duration. Duration falls back to 30 when non-positive.</summary>
    public virtual Walkthrough SetSchedule(DateTime? nextSessionAt, int durationMinutes)
    {
        NextSessionAt = nextSessionAt;
        DurationMinutes = durationMinutes > 0 ? durationMinutes : 30;
        return this;
    }

    /// <summary>Appends a session record (notes + optional outcome) authored by a reviewer.</summary>
    public virtual WalkthroughNote AddNote(Guid noteId, DateTime sessionDate, string notes, string? outcome, Guid authorId)
    {
        var note = new WalkthroughNote(noteId, Id, sessionDate, notes, outcome, authorId);
        Notes.Add(note);
        return note;
    }
}
