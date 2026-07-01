using System;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace DevTracker.Engagement.SavedFilters;

/// <summary>
/// CRUD for saved filters. Reads return the current user's own filters plus any shared filters;
/// mutations are restricted to the owner.
/// </summary>
public interface ISavedFilterAppService :
    ICrudAppService<
        SavedFilterDto,
        Guid,
        SavedFilterGetListInput,
        CreateUpdateSavedFilterDto,
        CreateUpdateSavedFilterDto>
{
}
