using System;
using System.Collections.Generic;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Agile.Goals;

public class GoalDto : FullAuditedEntityDto<Guid>
{
    public Guid? ProjectId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? OwnerId { get; set; }
    public GoalStatus Status { get; set; }
    public DateTime? TargetDate { get; set; }
    public List<ObjectiveDto> Objectives { get; set; } = new();
}
