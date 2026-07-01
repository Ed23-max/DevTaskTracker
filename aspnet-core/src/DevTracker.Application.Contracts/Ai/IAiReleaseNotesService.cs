using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DevTracker.Ai;

/// <summary>
/// UNIMPLEMENTED EXTENSION POINT reserved for future AI wiring. No implementation is provided
/// and this interface is intentionally NOT registered with dependency injection. It defines the
/// contract for drafting human-readable release notes from a set of completed work items.
/// </summary>
public interface IAiReleaseNotesService
{
    /// <summary>Drafts release notes for a release from its included work items.</summary>
    Task<AiReleaseNotesResult> GenerateReleaseNotesAsync(AiReleaseNotesRequest request);
}

/// <summary>Request for <see cref="IAiReleaseNotesService"/>.</summary>
public class AiReleaseNotesRequest
{
    public Guid ProjectId { get; set; }

    public Guid? ReleaseId { get; set; }

    /// <summary>Work item ids included in the release.</summary>
    public List<Guid> WorkItemIds { get; set; } = new();
}

/// <summary>Result for <see cref="IAiReleaseNotesService"/>.</summary>
public class AiReleaseNotesResult
{
    /// <summary>Release notes rendered as Markdown.</summary>
    public string Markdown { get; set; } = string.Empty;
}
