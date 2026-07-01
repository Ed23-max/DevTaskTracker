using System;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Agile.Boards;

public class BoardGetListInput : PagedAndSortedResultRequestDto
{
    public Guid? ProjectId { get; set; }
    public BoardType? Type { get; set; }
}
