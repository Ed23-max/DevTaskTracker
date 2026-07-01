using System;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Agile.Sprints;

public class SprintDto : FullAuditedEntityDto<Guid>
{
    public Guid ProjectId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? OwnerId { get; set; }
    public DateTime? StartDate { get; set; }
    public DateTime? EndDate { get; set; }
    public SprintStatus Status { get; set; }
    public string? Goal { get; set; }
    public decimal? CommittedPoints { get; set; }
    public int Order { get; set; }
}
