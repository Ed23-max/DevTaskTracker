using System;
using Volo.Abp.Application.Services;

namespace DevTracker.Collaboration.Watchers;

public interface IWatcherAppService :
    ICrudAppService<
        WatcherDto,
        Guid,
        WatcherGetListInput,
        CreateUpdateWatcherDto>
{
}
