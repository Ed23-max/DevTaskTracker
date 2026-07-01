using System;
using Volo.Abp.Application.Services;

namespace DevTracker.Hierarchy;

public interface IWorkspaceAppService
    : ICrudAppService<WorkspaceDto, Guid, GetWorkspaceListInput, CreateUpdateWorkspaceDto>
{
}
