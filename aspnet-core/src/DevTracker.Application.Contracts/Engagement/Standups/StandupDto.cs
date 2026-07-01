using System;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Engagement.Standups;

/// <summary>Read model for a single standup entry.</summary>
public class StandupDto : FullAuditedEntityDto<Guid>
{
    public Guid ProjectId { get; set; }

    public Guid UserId { get; set; }

    public DateTime Date { get; set; }

    public string Yesterday { get; set; } = string.Empty;

    public string Today { get; set; } = string.Empty;

    public string? Blockers { get; set; }
}
