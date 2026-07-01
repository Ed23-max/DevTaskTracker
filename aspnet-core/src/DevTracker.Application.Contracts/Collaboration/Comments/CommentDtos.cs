using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Collaboration.Comments;

public class CommentDto : FullAuditedEntityDto<Guid>
{
    public string EntityType { get; set; } = string.Empty;
    public Guid EntityId { get; set; }
    public string Text { get; set; } = string.Empty;
    public Guid? ParentCommentId { get; set; }
    public Guid? OwnerId { get; set; }
    public List<CommentMentionDto> Mentions { get; set; } = new();
}

public class CommentMentionDto
{
    public Guid CommentId { get; set; }
    public Guid MentionedUserId { get; set; }
}

public class CreateUpdateCommentDto
{
    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string EntityType { get; set; } = string.Empty;

    [Required]
    public Guid EntityId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.CommentMax)]
    public string Text { get; set; } = string.Empty;

    public Guid? ParentCommentId { get; set; }

    public List<Guid> MentionedUserIds { get; set; } = new();
}

public class CommentGetListInput : PagedAndSortedResultRequestDto
{
    public string? EntityType { get; set; }
    public Guid? EntityId { get; set; }
    public Guid? ParentCommentId { get; set; }
}
