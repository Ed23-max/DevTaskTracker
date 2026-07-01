using System;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Agile.Roadmaps;

public class RoadmapGetListInput : PagedAndSortedResultRequestDto
{
    public Guid? ProjectId { get; set; }
}
