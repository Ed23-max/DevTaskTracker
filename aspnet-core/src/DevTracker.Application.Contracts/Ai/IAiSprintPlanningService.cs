using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DevTracker.Ai;

/// <summary>
/// UNIMPLEMENTED EXTENSION POINT reserved for future AI wiring. No implementation is provided
/// and this interface is intentionally NOT registered with dependency injection. It defines the
/// contract for suggesting a sprint plan (which backlog items to pull in given a capacity).
/// </summary>
public interface IAiSprintPlanningService
{
    /// <summary>Suggests a set of backlog items to include in a sprint given a target capacity.</summary>
    Task<AiSprintPlanResult> SuggestSprintPlanAsync(AiSprintPlanRequest request);
}

/// <summary>Request for <see cref="IAiSprintPlanningService"/>.</summary>
public class AiSprintPlanRequest
{
    public Guid ProjectId { get; set; }

    /// <summary>Team capacity in story points for the sprint.</summary>
    public decimal CapacityStoryPoints { get; set; }

    /// <summary>Candidate backlog work item ids to consider.</summary>
    public List<Guid> CandidateWorkItemIds { get; set; } = new();
}

/// <summary>Result for <see cref="IAiSprintPlanningService"/>.</summary>
public class AiSprintPlanResult
{
    /// <summary>Work item ids recommended for the sprint, in priority order.</summary>
    public List<Guid> RecommendedWorkItemIds { get; set; } = new();

    public decimal PlannedStoryPoints { get; set; }

    public string? Rationale { get; set; }
}
