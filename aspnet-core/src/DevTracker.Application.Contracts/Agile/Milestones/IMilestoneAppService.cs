using System;
using Volo.Abp.Application.Services;

namespace DevTracker.Agile.Milestones;

public interface IMilestoneAppService :
    ICrudAppService<
        MilestoneDto,
        Guid,
        MilestoneGetListInput,
        CreateUpdateMilestoneDto>
{
}
