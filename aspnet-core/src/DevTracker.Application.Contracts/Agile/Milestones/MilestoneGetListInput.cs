using System;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Agile.Milestones;

public class MilestoneGetListInput : PagedAndSortedResultRequestDto
{
    public Guid? ProjectId { get; set; }
    public MilestoneStatus? Status { get; set; }
}
