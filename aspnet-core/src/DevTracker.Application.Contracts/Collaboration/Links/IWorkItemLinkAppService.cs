using System;
using Volo.Abp.Application.Services;

namespace DevTracker.Collaboration.Links;

public interface IWorkItemLinkAppService :
    ICrudAppService<
        WorkItemLinkDto,
        Guid,
        WorkItemLinkGetListInput,
        CreateWorkItemLinkDto>
{
}
