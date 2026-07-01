using System;
using Volo.Abp.Application.Services;

namespace DevTracker.Agile.Goals;

public interface IGoalAppService :
    ICrudAppService<
        GoalDto,
        Guid,
        GoalGetListInput,
        CreateUpdateGoalDto>
{
}
