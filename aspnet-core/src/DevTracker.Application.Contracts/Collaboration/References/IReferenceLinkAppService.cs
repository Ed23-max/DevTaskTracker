using System;
using Volo.Abp.Application.Services;

namespace DevTracker.Collaboration.References;

public interface IReferenceLinkAppService :
    ICrudAppService<
        ReferenceLinkDto,
        Guid,
        ReferenceLinkGetListInput,
        CreateUpdateReferenceLinkDto>
{
}
