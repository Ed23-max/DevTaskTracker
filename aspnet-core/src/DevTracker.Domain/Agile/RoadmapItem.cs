using System;
using Volo.Abp;
using Volo.Abp.Domain.Entities;

namespace DevTracker.Agile;

/// <summary>
/// A time-spanned bar on a <see cref="Roadmap"/>, optionally linked to a work item.
/// Child entity of the Roadmap aggregate.
/// </summary>
public class RoadmapItem : Entity<Guid>
{
    /// <summary>The roadmap this item belongs to.</summary>
    public virtual Guid RoadmapId { get; protected set; }

    /// <summary>Title of the roadmap item.</summary>
    public virtual string Title { get; protected set; } = string.Empty;

    /// <summary>Start of the item's time span.</summary>
    public virtual DateTime StartDate { get; protected set; }

    /// <summary>End of the item's time span.</summary>
    public virtual DateTime EndDate { get; protected set; }

    /// <summary>Optional work item this roadmap bar represents (cross-aggregate reference by id).</summary>
    public virtual Guid? WorkItemId { get; protected set; }

    /// <summary>Swimlane index the item is rendered in.</summary>
    public virtual int Lane { get; protected set; }

    protected RoadmapItem()
    {
    }

    public RoadmapItem(
        Guid id,
        Guid roadmapId,
        string title,
        DateTime startDate,
        DateTime endDate,
        int lane,
        Guid? workItemId = null)
        : base(id)
    {
        RoadmapId = roadmapId;
        SetDetails(title, startDate, endDate, lane, workItemId);
    }

    public RoadmapItem SetDetails(string title, DateTime startDate, DateTime endDate, int lane, Guid? workItemId)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);

        if (endDate < startDate)
        {
            throw new BusinessException("DevTracker:Agile:RoadmapItemEndBeforeStart")
                .WithData("StartDate", startDate)
                .WithData("EndDate", endDate);
        }

        StartDate = startDate;
        EndDate = endDate;
        Lane = lane;
        WorkItemId = workItemId;
        return this;
    }
}
