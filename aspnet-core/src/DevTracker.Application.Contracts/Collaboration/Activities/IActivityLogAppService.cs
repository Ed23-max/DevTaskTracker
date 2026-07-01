using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace DevTracker.Collaboration.Activities;

/// <summary>
/// Append-only activity feed: entries can be recorded and listed but never
/// updated or deleted.
/// </summary>
public interface IActivityLogAppService : IApplicationService
{
    Task<ActivityLogDto> GetAsync(Guid id);

    Task<PagedResultDto<ActivityLogDto>> GetListAsync(ActivityLogGetListInput input);

    Task<ActivityLogDto> RecordAsync(CreateActivityLogDto input);
}
