using System;
using DevTracker.Common;
using Volo.Abp;
using Volo.Abp.Domain.Entities;

namespace DevTracker.Engagement.Walkthroughs;

/// <summary>
/// A single held-session record inside a <see cref="Walkthrough"/>: the date the session was
/// held, the reviewer's notes, an optional outcome/decision, and the author. These accumulate
/// over time to form the walkthrough's review history.
/// </summary>
public class WalkthroughNote : Entity<Guid>
{
    /// <summary>Owning walkthrough.</summary>
    public virtual Guid WalkthroughId { get; protected set; }

    /// <summary>The date/time the reviewed session took place.</summary>
    public virtual DateTime SessionDate { get; protected set; }

    /// <summary>Free-text notes captured during the session.</summary>
    public virtual string Notes { get; protected set; } = string.Empty;

    /// <summary>Optional outcome/decision recorded for the session.</summary>
    public virtual string? Outcome { get; protected set; }

    /// <summary>The reviewer who authored this note. Reference by id only.</summary>
    public virtual Guid AuthorId { get; protected set; }

    protected WalkthroughNote()
    {
    }

    public WalkthroughNote(
        Guid id,
        Guid walkthroughId,
        DateTime sessionDate,
        string notes,
        string? outcome,
        Guid authorId)
        : base(id)
    {
        WalkthroughId = walkthroughId;
        SessionDate = sessionDate;
        AuthorId = authorId;
        SetContent(notes, outcome);
    }

    /// <summary>Replaces the note body / outcome.</summary>
    public virtual WalkthroughNote SetContent(string notes, string? outcome)
    {
        Notes = Check.NotNullOrWhiteSpace(notes, nameof(notes), DevTrackerFieldLengths.DescriptionMax);
        Outcome = outcome;
        return this;
    }
}
