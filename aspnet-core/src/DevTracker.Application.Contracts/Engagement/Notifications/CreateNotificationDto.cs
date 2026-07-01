using System;
using System.ComponentModel.DataAnnotations;
using DevTracker.Enums;

namespace DevTracker.Engagement.Notifications;

/// <summary>
/// Input used by other features to enqueue a notification for a target user.
/// Guarded by the Notifications.Manage permission on the app service.
/// </summary>
public class CreateNotificationDto
{
    [Required]
    public Guid UserId { get; set; }

    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    public NotificationType Type { get; set; }

    [StringLength(DevTrackerFieldLengths.ShortTextMax)]
    public string? Text { get; set; }

    [StringLength(DevTrackerFieldLengths.UrlMax)]
    public string? Link { get; set; }
}
