using System;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Agile.Goals;

public class ObjectiveDto : EntityDto<Guid>
{
    public Guid GoalId { get; set; }
    public string Title { get; set; } = string.Empty;
    public decimal ProgressPercent { get; set; }
}
