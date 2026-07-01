using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Services;

namespace DevTracker.Collaboration.Checklists;

public interface IChecklistAppService :
    ICrudAppService<
        ChecklistDto,
        Guid,
        ChecklistGetListInput,
        CreateUpdateChecklistDto>
{
    Task<ChecklistDto> AddItemAsync(Guid id, CreateChecklistItemDto input);

    Task<ChecklistDto> ToggleItemAsync(Guid id, Guid itemId, ToggleChecklistItemDto input);

    Task<ChecklistDto> RemoveItemAsync(Guid id, Guid itemId);

    Task<ChecklistDto> ReorderAsync(Guid id, ReorderChecklistDto input);
}
