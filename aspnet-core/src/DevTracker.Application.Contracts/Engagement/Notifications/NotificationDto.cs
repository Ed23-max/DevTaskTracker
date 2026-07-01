using System;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Engagement.Notifications;

/// <summary>Read model for a single in-app notification.</summary>
public class NotificationDto : FullAuditedEntityDto<Guid>
{
    public Guid UserId { get; set; }

    public string Title { get; set; } = string.Empty;

    public string? Text { get; set; }

    public NotificationType Type { get; set; }

    public bool IsRead { get; set; }

    public string? Link { get; set; }
}
