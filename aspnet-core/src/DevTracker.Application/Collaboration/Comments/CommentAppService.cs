using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Collaboration.Comments;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Collaboration.Comments;

[Authorize(CollaborationPermissions.Comments.Default)]
public class CommentAppService :
    CrudAppService<
        Comment,
        CommentDto,
        Guid,
        CommentGetListInput,
        CreateUpdateCommentDto>,
    ICommentAppService
{
    public CommentAppService(IRepository<Comment, Guid> repository)
        : base(repository)
    {
        GetPolicyName = CollaborationPermissions.Comments.Default;
        GetListPolicyName = CollaborationPermissions.Comments.Default;
        CreatePolicyName = CollaborationPermissions.Comments.Create;
        UpdatePolicyName = CollaborationPermissions.Comments.Update;
        DeletePolicyName = CollaborationPermissions.Comments.Delete;
    }

    protected override async Task<IQueryable<Comment>> CreateFilteredQueryAsync(CommentGetListInput input)
    {
        var query = await Repository.WithDetailsAsync(x => x.Mentions);

        return query
            .WhereIf(!string.IsNullOrWhiteSpace(input.EntityType), x => x.EntityType == input.EntityType)
            .WhereIf(input.EntityId.HasValue, x => x.EntityId == input.EntityId!.Value)
            .WhereIf(input.ParentCommentId.HasValue, x => x.ParentCommentId == input.ParentCommentId!.Value);
    }

    protected override async Task<Comment> GetEntityByIdAsync(Guid id)
    {
        var query = await Repository.WithDetailsAsync(x => x.Mentions);
        var comment = await AsyncExecuter.FirstOrDefaultAsync(query.Where(x => x.Id == id));
        if (comment == null)
        {
            throw new EntityNotFoundException(typeof(Comment), id);
        }

        return comment;
    }

    protected override Task<Comment> MapToEntityAsync(CreateUpdateCommentDto createInput)
    {
        var comment = new Comment(
            GuidGenerator.Create(),
            createInput.EntityType,
            createInput.EntityId,
            createInput.Text,
            createInput.ParentCommentId);

        comment.SetMentions(createInput.MentionedUserIds);

        return Task.FromResult(comment);
    }

    protected override Task MapToEntityAsync(CreateUpdateCommentDto updateInput, Comment entity)
    {
        entity.SetText(updateInput.Text);
        entity.SetMentions(updateInput.MentionedUserIds);
        return Task.CompletedTask;
    }
}
