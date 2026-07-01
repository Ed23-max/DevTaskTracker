using System;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Agile.Sprints;

public class SprintGetListInput : PagedAndSortedResultRequestDto
{
    public Guid? ProjectId { get; set; }
    public SprintStatus? Status { get; set; }
}
