using System;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Engagement.SavedFilters;

/// <summary>Read model for a saved filter.</summary>
public class SavedFilterDto : FullAuditedEntityDto<Guid>
{
    public Guid UserId { get; set; }

    public string Name { get; set; } = string.Empty;

    public string EntityType { get; set; } = string.Empty;

    public string QueryJson { get; set; } = string.Empty;

    public bool IsShared { get; set; }
}
