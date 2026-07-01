using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Services;

namespace DevTracker.Hierarchy;

public interface IProjectAppService
    : ICrudAppService<ProjectDto, Guid, GetProjectListInput, CreateUpdateProjectDto>
{
    /// <summary>Records a deployment for the project now (sets LastDeployedAt).</summary>
    Task<ProjectDto> RecordDeployAsync(Guid id);
}
