using System;

namespace DevTracker.Agile.Charts;

/// <summary>Committed vs completed points for a single completed sprint.</summary>
public class VelocityPointDto
{
    public Guid SprintId { get; set; }
    public string SprintName { get; set; } = string.Empty;
    public decimal CommittedPoints { get; set; }
    public decimal CompletedPoints { get; set; }
}
