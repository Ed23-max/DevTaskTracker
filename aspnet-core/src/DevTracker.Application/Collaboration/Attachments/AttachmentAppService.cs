using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using DevTracker.Collaboration.Attachments;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Collaboration.Attachments;

[Authorize(CollaborationPermissions.Attachments.Default)]
public class AttachmentAppService : DevTrackerAppService, IAttachmentAppService
{
    private readonly IRepository<Attachment, Guid> _attachmentRepository;
    private readonly IRepository<AttachmentContent, Guid> _contentRepository;

    public AttachmentAppService(
        IRepository<Attachment, Guid> attachmentRepository,
        IRepository<AttachmentContent, Guid> contentRepository)
    {
        _attachmentRepository = attachmentRepository;
        _contentRepository = contentRepository;
    }

    public virtual async Task<AttachmentDto> GetAsync(Guid id)
    {
        var attachment = await _attachmentRepository.GetAsync(id);
        return ObjectMapper.Map<Attachment, AttachmentDto>(attachment);
    }

    public virtual async Task<PagedResultDto<AttachmentDto>> GetListAsync(AttachmentGetListInput input)
    {
        var queryable = await _attachmentRepository.GetQueryableAsync();

        queryable = queryable
            .WhereIf(!string.IsNullOrWhiteSpace(input.EntityType), x => x.EntityType == input.EntityType)
            .WhereIf(input.EntityId.HasValue, x => x.EntityId == input.EntityId!.Value);

        var totalCount = await AsyncExecuter.CountAsync(queryable);

        var sorting = string.IsNullOrWhiteSpace(input.Sorting)
            ? nameof(Attachment.CreationTime) + " DESC"
            : input.Sorting;

        queryable = queryable
            .OrderBy(sorting)
            .PageBy(input.SkipCount, input.MaxResultCount);

        var attachments = await AsyncExecuter.ToListAsync(queryable);

        return new PagedResultDto<AttachmentDto>(
            totalCount,
            ObjectMapper.Map<List<Attachment>, List<AttachmentDto>>(attachments));
    }

    [Authorize(CollaborationPermissions.Attachments.Create)]
    public virtual async Task<AttachmentDto> UploadAsync(CreateAttachmentDto input)
    {
        var attachment = new Attachment(
            GuidGenerator.Create(),
            input.EntityType,
            input.EntityId,
            input.FileName,
            input.ContentType,
            input.Content.LongLength);

        await _attachmentRepository.InsertAsync(attachment, autoSave: true);

        var content = new AttachmentContent(attachment.Id, input.Content);
        await _contentRepository.InsertAsync(content, autoSave: true);

        return ObjectMapper.Map<Attachment, AttachmentDto>(attachment);
    }

    public virtual async Task<AttachmentDownloadDto> DownloadAsync(Guid id)
    {
        var attachment = await _attachmentRepository.GetAsync(id);
        var content = await _contentRepository.GetAsync(id);

        return new AttachmentDownloadDto
        {
            Id = attachment.Id,
            FileName = attachment.FileName,
            ContentType = attachment.ContentType,
            SizeBytes = attachment.SizeBytes,
            Content = content.Content
        };
    }

    [Authorize(CollaborationPermissions.Attachments.Delete)]
    public virtual async Task DeleteAsync(Guid id)
    {
        await _contentRepository.DeleteAsync(id, autoSave: true);
        await _attachmentRepository.DeleteAsync(id, autoSave: true);
    }
}
