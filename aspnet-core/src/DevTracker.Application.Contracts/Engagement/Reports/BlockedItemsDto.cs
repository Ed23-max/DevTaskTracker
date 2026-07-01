using System;

namespace DevTracker.Engagement.Reports;

/// <summary>
/// Count of work items currently considered "blocked". Approximated as items in the
/// Review or Testing stages until an explicit blocked-flag is introduced.
/// </summary>
public class BlockedItemsDto
{
    public Guid ProjectId { get; set; }

    public int BlockedCount { get; set; }
}
