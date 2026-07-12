using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Collaboration.Comments;
using DevTracker.Hierarchy;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Services;
using Volo.Abp.Authorization;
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
    private readonly ProjectAccessGuard _accessGuard;

    public CommentAppService(IRepository<Comment, Guid> repository, ProjectAccessGuard accessGuard)
        : base(repository)
    {
        _accessGuard = accessGuard;
        GetPolicyName = CollaborationPermissions.Comments.Default;
        GetListPolicyName = CollaborationPermissions.Comments.Default;
        CreatePolicyName = CollaborationPermissions.Comments.Create;
        UpdatePolicyName = CollaborationPermissions.Comments.Update;
        DeletePolicyName = CollaborationPermissions.Comments.Delete;
    }

    protected override async Task<IQueryable<Comment>> CreateFilteredQueryAsync(CommentGetListInput input)
    {
        // A comment thread is always requested for a specific entity. A non-ViewAll caller may
        // only read comments on an entity whose project they belong to.
        await EnsureEntityScopeAsync(input.EntityType, input.EntityId);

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

        await _accessGuard.EnsureEntityAsync(comment.EntityType, comment.EntityId);
        return comment;
    }

    protected override async Task DeleteByIdAsync(Guid id)
    {
        var comment = await Repository.GetAsync(id);
        await _accessGuard.EnsureEntityAsync(comment.EntityType, comment.EntityId);
        await base.DeleteByIdAsync(id);
    }

    /// <summary>
    /// Enforces that a non-ViewAll caller may only touch comments scoped to a single entity in a
    /// project they belong to. A broad (no-entity) query is denied for such callers.
    /// </summary>
    private async Task EnsureEntityScopeAsync(string? entityType, Guid? entityId)
    {
        var allowed = await _accessGuard.AllowedProjectIdsOrAllAsync();
        if (allowed == null)
        {
            return; // ViewAll
        }

        if (!entityId.HasValue)
        {
            throw new AbpAuthorizationException("Comments must be requested for a specific entity.");
        }

        await _accessGuard.EnsureEntityAsync(entityType, entityId.Value);
    }

    protected override async Task<Comment> MapToEntityAsync(CreateUpdateCommentDto createInput)
    {
        await _accessGuard.EnsureEntityAsync(createInput.EntityType, createInput.EntityId);
        var comment = new Comment(
            GuidGenerator.Create(),
            createInput.EntityType,
            createInput.EntityId,
            createInput.Text,
            createInput.ParentCommentId);

        comment.SetMentions(createInput.MentionedUserIds);

        return comment;
    }

    protected override Task MapToEntityAsync(CreateUpdateCommentDto updateInput, Comment entity)
    {
        entity.SetText(updateInput.Text);
        entity.SetMentions(updateInput.MentionedUserIds);
        return Task.CompletedTask;
    }
}
