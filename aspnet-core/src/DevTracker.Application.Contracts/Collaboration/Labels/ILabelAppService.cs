using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace DevTracker.Collaboration.Labels;

public interface ILabelAppService :
    ICrudAppService<
        LabelDto,
        Guid,
        LabelGetListInput,
        CreateUpdateLabelDto>
{
    Task AssignToWorkItemAsync(AssignWorkItemLabelDto input);

    Task RemoveFromWorkItemAsync(AssignWorkItemLabelDto input);

    Task<ListResultDto<LabelDto>> GetWorkItemLabelsAsync(Guid workItemId);
}
