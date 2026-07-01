using System;
using System.Collections.Generic;
using System.Threading.Tasks;

namespace DevTracker.Ai;

/// <summary>
/// UNIMPLEMENTED EXTENSION POINT reserved for future AI wiring. No implementation is provided
/// and this interface is intentionally NOT registered with dependency injection. It defines the
/// contract for generating draft work items (tasks/subtasks) from a natural-language description.
/// </summary>
public interface IAiTaskGenerationService
{
    /// <summary>Generates candidate work items for a project from a free-text prompt.</summary>
    Task<AiTaskGenerationResult> GenerateTasksAsync(AiTaskGenerationRequest request);
}

/// <summary>Request for <see cref="IAiTaskGenerationService"/>.</summary>
public class AiTaskGenerationRequest
{
    public Guid ProjectId { get; set; }

    public Guid? ModuleId { get; set; }

    public string Prompt { get; set; } = string.Empty;

    /// <summary>Optional upper bound on the number of tasks to generate.</summary>
    public int? MaxItems { get; set; }
}

/// <summary>Result for <see cref="IAiTaskGenerationService"/>.</summary>
public class AiTaskGenerationResult
{
    public List<AiGeneratedTaskDto> Tasks { get; set; } = new();
}

/// <summary>A single AI-proposed task (a draft, not yet persisted).</summary>
public class AiGeneratedTaskDto
{
    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public decimal? EstimatedStoryPoints { get; set; }
}
