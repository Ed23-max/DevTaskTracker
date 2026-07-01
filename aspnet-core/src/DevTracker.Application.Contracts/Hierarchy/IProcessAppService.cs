using System;
using Volo.Abp.Application.Services;

namespace DevTracker.Hierarchy;

public interface IProcessAppService
    : ICrudAppService<ProcessDto, Guid, GetProcessListInput, CreateUpdateProcessDto>
{
}
