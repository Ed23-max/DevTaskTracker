using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using DevTracker.Enums;

namespace DevTracker.Agile.Boards;

public class CreateUpdateBoardColumnDto
{
    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string Name { get; set; } = string.Empty;

    [Required]
    public WorkItemStatus MappedStatus { get; set; }

    public int Order { get; set; }

    [Range(0, int.MaxValue)]
    public int? WipLimit { get; set; }
}

public class CreateUpdateBoardDto
{
    [Required]
    public Guid ProjectId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? Description { get; set; }

    public Guid? OwnerId { get; set; }

    [Required]
    public BoardType Type { get; set; }

    public List<CreateUpdateBoardColumnDto> Columns { get; set; } = new();
}
