using System;
using Volo.Abp.Application.Services;

namespace DevTracker.Collaboration.TimeLogs;

public interface ITimeLogAppService :
    ICrudAppService<
        TimeLogDto,
        Guid,
        TimeLogGetListInput,
        CreateUpdateTimeLogDto>
{
}
