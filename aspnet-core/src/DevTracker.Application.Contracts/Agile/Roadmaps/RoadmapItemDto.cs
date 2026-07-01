using System;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Agile.Roadmaps;

public class RoadmapItemDto : EntityDto<Guid>
{
    public Guid RoadmapId { get; set; }
    public string Title { get; set; } = string.Empty;
    public DateTime StartDate { get; set; }
    public DateTime EndDate { get; set; }
    public Guid? WorkItemId { get; set; }
    public int Lane { get; set; }
}
