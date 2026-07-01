using System;
using System.Collections.Generic;
using System.Linq;
using DevTracker.Common;
using Volo.Abp;

namespace DevTracker.Agile;

/// <summary>
/// A project roadmap timeline. Owns a set of time-spanned <see cref="RoadmapItem"/>
/// children arranged across swimlanes.
/// </summary>
public class Roadmap : DevTrackerAggregateRoot
{
    /// <summary>The project this roadmap belongs to (cross-aggregate reference by id).</summary>
    public virtual Guid ProjectId { get; protected set; }

    /// <summary>Items placed on the roadmap timeline.</summary>
    public virtual List<RoadmapItem> Items { get; protected set; }

    protected Roadmap()
    {
        Items = new List<RoadmapItem>();
    }

    public Roadmap(Guid id, Guid projectId, string title)
        : base(id)
    {
        ProjectId = projectId;
        Items = new List<RoadmapItem>();
        SetInfo(title);
    }

    public Roadmap SetInfo(string title)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
        return this;
    }

    public RoadmapItem AddItem(
        Guid id,
        string title,
        DateTime startDate,
        DateTime endDate,
        int lane,
        Guid? workItemId = null)
    {
        if (Items.Any(i => i.Id == id))
        {
            throw new BusinessException("DevTracker:Agile:DuplicateRoadmapItem").WithData("Id", id);
        }

        var item = new RoadmapItem(id, Id, title, startDate, endDate, lane, workItemId);
        Items.Add(item);
        return item;
    }

    public void ClearItems()
    {
        Items.Clear();
    }
}
