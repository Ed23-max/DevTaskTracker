using System;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Agile.Boards;

public class BoardColumnDto : EntityDto<Guid>
{
    public Guid BoardId { get; set; }
    public string Name { get; set; } = string.Empty;
    public WorkItemStatus MappedStatus { get; set; }
    public int Order { get; set; }
    public int? WipLimit { get; set; }
}
