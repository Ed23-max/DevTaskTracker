using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace DevTracker.Agile.Sprints;

public interface ISprintAppService :
    ICrudAppService<
        SprintDto,
        Guid,
        SprintGetListInput,
        CreateUpdateSprintDto>
{
    /// <summary>Transitions a planned sprint into the active state.</summary>
    Task<SprintDto> StartAsync(Guid id);

    /// <summary>Closes out an active sprint.</summary>
    Task<SprintDto> CompleteAsync(Guid id);
}
