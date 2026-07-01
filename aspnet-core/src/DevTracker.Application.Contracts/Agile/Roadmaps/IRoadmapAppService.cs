using System;
using Volo.Abp.Application.Services;

namespace DevTracker.Agile.Roadmaps;

public interface IRoadmapAppService :
    ICrudAppService<
        RoadmapDto,
        Guid,
        RoadmapGetListInput,
        CreateUpdateRoadmapDto>
{
}
