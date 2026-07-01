using System;
using DevTracker.Common;
using DevTracker.Enums;
using Volo.Abp;

namespace DevTracker.Agile;

/// <summary>
/// A versioned release of a project. Tracks its version string, delivery status,
/// planned/actual release date and free-text release notes.
/// </summary>
public class Release : DevTrackerAggregateRoot
{
    /// <summary>The project this release belongs to (cross-aggregate reference by id).</summary>
    public virtual Guid ProjectId { get; protected set; }

    /// <summary>Version identifier (e.g. "1.4.0").</summary>
    public virtual string Version { get; protected set; } = string.Empty;

    /// <summary>Delivery status of the release.</summary>
    public virtual ReleaseStatus Status { get; protected set; }

    /// <summary>Planned or actual release date.</summary>
    public virtual DateTime? ReleaseDate { get; protected set; }

    /// <summary>Free-text release notes / changelog.</summary>
    public virtual string? Notes { get; protected set; }

    protected Release()
    {
    }

    public Release(
        Guid id,
        Guid projectId,
        string title,
        string version,
        ReleaseStatus status = ReleaseStatus.Planned,
        DateTime? releaseDate = null,
        string? notes = null)
        : base(id)
    {
        ProjectId = projectId;
        SetDetails(title, version, status, releaseDate, notes);
    }

    public Release SetDetails(
        string title,
        string version,
        ReleaseStatus status,
        DateTime? releaseDate,
        string? notes)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
        Version = Check.NotNullOrWhiteSpace(version, nameof(version), DevTrackerFieldLengths.CodeMax);
        Status = status;
        ReleaseDate = releaseDate;
        Notes = notes;
        return this;
    }

    /// <summary>
    /// Approves a planned release for rollout, moving it into the in-progress state.
    /// Requires the release to be <see cref="ReleaseStatus.Planned"/>.
    /// </summary>
    public Release Approve()
    {
        if (Status != ReleaseStatus.Planned)
        {
            throw new BusinessException("DevTracker:Agile:ReleaseNotPlanned")
                .WithData("Status", Status);
        }

        Status = ReleaseStatus.InProgress;
        return this;
    }

    /// <summary>Marks the release as shipped, recording the release date if not already set.</summary>
    public Release MarkReleased()
    {
        if (Status == ReleaseStatus.Cancelled)
        {
            throw new BusinessException("DevTracker:Agile:ReleaseCancelled");
        }

        Status = ReleaseStatus.Released;
        ReleaseDate ??= DateTime.UtcNow;
        return this;
    }
}
