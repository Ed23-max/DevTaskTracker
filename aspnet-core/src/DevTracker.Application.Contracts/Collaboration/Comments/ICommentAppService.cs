using System;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace DevTracker.Collaboration.Comments;

public interface ICommentAppService :
    ICrudAppService<
        CommentDto,
        Guid,
        CommentGetListInput,
        CreateUpdateCommentDto>
{
}
