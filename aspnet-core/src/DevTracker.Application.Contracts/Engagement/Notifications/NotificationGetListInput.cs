using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Engagement.Notifications;

/// <summary>Paged query for the current user's notifications with optional filters.</summary>
public class NotificationGetListInput : PagedAndSortedResultRequestDto
{
    /// <summary>When set, restricts to read (true) or unread (false) notifications.</summary>
    public bool? IsRead { get; set; }

    /// <summary>When set, restricts to a single notification type.</summary>
    public NotificationType? Type { get; set; }
}
