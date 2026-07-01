using System;
using System.Collections.Generic;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Agile.Boards;

public class BoardDto : FullAuditedEntityDto<Guid>
{
    public Guid ProjectId { get; set; }
    public string Title { get; set; } = string.Empty;
    public string? Description { get; set; }
    public Guid? OwnerId { get; set; }
    public BoardType Type { get; set; }
    public List<BoardColumnDto> Columns { get; set; } = new();
}
