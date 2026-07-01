using System;
using System.Threading.Tasks;

namespace DevTracker.Ai;

/// <summary>
/// UNIMPLEMENTED EXTENSION POINT reserved for future AI wiring. No implementation is provided
/// and this interface is intentionally NOT registered with dependency injection. It defines the
/// contract for summarising a team's standups for a given day into a concise digest.
/// </summary>
public interface IAiStandupSummaryService
{
    /// <summary>Summarises all standups for a project on a given date.</summary>
    Task<AiStandupSummaryResult> SummarizeAsync(AiStandupSummaryRequest request);
}

/// <summary>Request for <see cref="IAiStandupSummaryService"/>.</summary>
public class AiStandupSummaryRequest
{
    public Guid ProjectId { get; set; }

    public DateTime Date { get; set; }
}

/// <summary>Result for <see cref="IAiStandupSummaryService"/>.</summary>
public class AiStandupSummaryResult
{
    public string Summary { get; set; } = string.Empty;

    /// <summary>Highlighted blockers extracted across the team's standups.</summary>
    public string? Blockers { get; set; }
}
