using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DevTracker.Ai;

/// <summary>
/// UNIMPLEMENTED EXTENSION POINT reserved for future AI wiring. No implementation is provided
/// and this interface is intentionally NOT registered with dependency injection. It defines the
/// contract for surfacing delivery risks (slipping items, overload, dependency chains) in a project.
/// </summary>
public interface IAiRiskDetectionService
{
    /// <summary>Analyses a project and returns detected delivery risks.</summary>
    Task<AiRiskDetectionResult> DetectRisksAsync(AiRiskDetectionRequest request);
}

/// <summary>Request for <see cref="IAiRiskDetectionService"/>.</summary>
public class AiRiskDetectionRequest
{
    public Guid ProjectId { get; set; }
}

/// <summary>Result for <see cref="IAiRiskDetectionService"/>.</summary>
public class AiRiskDetectionResult
{
    public List<AiRiskDto> Risks { get; set; } = new();
}

/// <summary>A single detected risk.</summary>
public class AiRiskDto
{
    public string Title { get; set; } = string.Empty;

    public string? Detail { get; set; }

    /// <summary>Model confidence in the range 0..1.</summary>
    public double Severity { get; set; }

    /// <summary>Work item ids the risk relates to, if any.</summary>
    public List<Guid> RelatedWorkItemIds { get; set; } = new();
}
