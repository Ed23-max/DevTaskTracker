using System;

namespace DevTracker.Agile.Charts;

/// <summary>A single day on a sprint burndown chart.</summary>
public class BurndownPointDto
{
    public DateTime Date { get; set; }

    /// <summary>Actual remaining committed points at the end of this day.</summary>
    public decimal RemainingPoints { get; set; }

    /// <summary>Ideal remaining points if work burned down linearly.</summary>
    public decimal IdealPoints { get; set; }
}
