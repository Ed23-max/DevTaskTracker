using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DevTracker.Ai;

/// <summary>
/// UNIMPLEMENTED EXTENSION POINT reserved for future AI wiring. No implementation is provided
/// and this interface is intentionally NOT registered with dependency injection. It defines the
/// contract for producing an overall project-health assessment (score, RAG status, drivers).
/// </summary>
public interface IAiProjectHealthService
{
    /// <summary>Assesses the overall health of a project.</summary>
    Task<AiProjectHealthResult> AssessHealthAsync(AiProjectHealthRequest request);
}

/// <summary>Request for <see cref="IAiProjectHealthService"/>.</summary>
public class AiProjectHealthRequest
{
    public Guid ProjectId { get; set; }
}

/// <summary>Result for <see cref="IAiProjectHealthService"/>.</summary>
public class AiProjectHealthResult
{
    /// <summary>Health score in the range 0..100.</summary>
    public int Score { get; set; }

    /// <summary>Red/Amber/Green style status label.</summary>
    public string Status { get; set; } = string.Empty;

    /// <summary>Key factors driving the assessment.</summary>
    public List<string> Drivers { get; set; } = new();
}
