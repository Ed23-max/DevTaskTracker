using Volo.Abp.Application.Dtos;

namespace DevTracker.Engagement.SavedFilters;

/// <summary>Paged query for saved filters (own filters plus shared ones), optionally by entity type.</summary>
public class SavedFilterGetListInput : PagedAndSortedResultRequestDto
{
    /// <summary>When set, restricts results to this entity type.</summary>
    public string? EntityType { get; set; }
}
