using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace DevTracker.Collaboration.Attachments;

public interface IAttachmentAppService : IApplicationService
{
    Task<AttachmentDto> GetAsync(Guid id);

    Task<PagedResultDto<AttachmentDto>> GetListAsync(AttachmentGetListInput input);

    Task<AttachmentDto> UploadAsync(CreateAttachmentDto input);

    Task<AttachmentDownloadDto> DownloadAsync(Guid id);

    Task DeleteAsync(Guid id);
}
