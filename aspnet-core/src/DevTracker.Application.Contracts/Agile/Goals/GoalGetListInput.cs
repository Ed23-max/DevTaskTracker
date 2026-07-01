using System;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Agile.Goals;

public class GoalGetListInput : PagedAndSortedResultRequestDto
{
    public Guid? ProjectId { get; set; }
    public GoalStatus? Status { get; set; }
}
