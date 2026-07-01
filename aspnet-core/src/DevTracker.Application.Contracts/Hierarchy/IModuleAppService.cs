using System;
using Volo.Abp.Application.Services;

namespace DevTracker.Hierarchy;

public interface IModuleAppService
    : ICrudAppService<ModuleDto, Guid, GetModuleListInput, CreateUpdateModuleDto>
{
}
