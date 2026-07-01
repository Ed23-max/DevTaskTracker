using System;
using System.Collections.Generic;

namespace DevTracker.Hierarchy;

/// <summary>
/// The two-sided, weighted progress roll-up for a single scope (project, process or module).
/// Progress is never merged into one "done": <see cref="PercentDeveloped"/> reflects the
/// builders' claim (developer-complete) while <see cref="PercentVerified"/> reflects QA's
/// independent confirmation (QA-verified). <see cref="PercentCredited"/> blends the two using
/// the configurable partial-credit weight (<see cref="DeveloperCompleteWeight"/>): a not-yet-
/// developed item counts 0%, a developer-complete-but-not-verified item counts the weight
/// (default 50%), and a QA-verified item counts 100%.
/// </summary>
public class ProgressRollupDto
{
    /// <summary>Id of the scope this roll-up describes (project/process/module id).</summary>
    public Guid ScopeId { get; set; }

    /// <summary>"Project", "Process" or "Module".</summary>
    public string ScopeType { get; set; } = string.Empty;

    /// <summary>Optional human-readable label for the scope (e.g. the process title).</summary>
    public string? ScopeName { get; set; }

    /// <summary>Number of atomic (leaf) work items rolled up into this scope.</summary>
    public int TotalItems { get; set; }

    /// <summary>Count of leaf items that are developer-complete (QA-verified implies this).</summary>
    public int DevelopedCount { get; set; }

    /// <summary>Count of leaf items that are QA-verified.</summary>
    public int VerifiedCount { get; set; }

    // --- Count-based percentages (each item weighted equally) ---------------------------------

    /// <summary>% of items that are developer-complete (0..100), count-based.</summary>
    public double PercentDeveloped { get; set; }

    /// <summary>% of items that are QA-verified &amp; validated (0..100), count-based.</summary>
    public double PercentVerified { get; set; }

    /// <summary>Blended credited progress using the partial-credit weight (0..100), count-based.</summary>
    public double PercentCredited { get; set; }

    // --- Weighted percentages (by agreed estimate, else story points, else item count) --------

    /// <summary>% developer-complete weighted by <see cref="WeightBasis"/> (0..100).</summary>
    public double WeightedPercentDeveloped { get; set; }

    /// <summary>% QA-verified weighted by <see cref="WeightBasis"/> (0..100).</summary>
    public double WeightedPercentVerified { get; set; }

    /// <summary>Blended credited progress weighted by <see cref="WeightBasis"/> (0..100).</summary>
    public double WeightedPercentCredited { get; set; }

    /// <summary>Total weight of the leaf items under this scope (sum of per-item weights).</summary>
    public double TotalWeight { get; set; }

    /// <summary>Which basis was used for the weighted figures: "AgreedEstimateMinutes", "StoryPoints" or "ItemCount".</summary>
    public string WeightBasis { get; set; } = "ItemCount";

    /// <summary>The partial-credit weight (0..1) applied to developer-complete-but-not-verified items.</summary>
    public double DeveloperCompleteWeight { get; set; }
}

/// <summary>
/// The project-level two-sided roll-up plus a per-process breakdown, for the management dashboard.
/// </summary>
public class ProjectProgressRollupDto
{
    public Guid ProjectId { get; set; }

    /// <summary>Overall project roll-up across every leaf work item.</summary>
    public ProgressRollupDto Overall { get; set; } = new();

    /// <summary>Per-process roll-ups (grouped via Module.ProcessId).</summary>
    public List<ProgressRollupDto> Processes { get; set; } = new();
}
