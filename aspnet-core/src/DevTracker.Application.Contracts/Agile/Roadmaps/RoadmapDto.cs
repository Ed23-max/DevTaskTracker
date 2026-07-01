using System;
using System.Collections.Generic;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Agile.Roadmaps;

public class RoadmapDto : FullAuditedEntityDto<Guid>
{
    public Guid ProjectId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? OwnerId { get; set; }
    public List<RoadmapItemDto> Items { get; set; } = new();
}
