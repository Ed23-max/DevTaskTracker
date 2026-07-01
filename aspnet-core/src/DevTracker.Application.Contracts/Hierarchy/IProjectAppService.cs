using System;
using Volo.Abp.Application.Services;

namespace DevTracker.Hierarchy;

public interface IProjectAppService
    : ICrudAppService<ProjectDto, Guid, GetProjectListInput, CreateUpdateProjectDto>
{
}
