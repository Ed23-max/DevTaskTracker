using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace DevTracker.Engagement.Notifications;

/// <summary>Notification centre for the current user, plus an enqueue entry point for other features.</summary>
public interface INotificationAppService : IApplicationService
{
    /// <summary>Returns a paged list of the current user's notifications.</summary>
    Task<PagedResultDto<NotificationDto>> GetMyListAsync(NotificationGetListInput input);

    /// <summary>Returns the count of the current user's unread notifications.</summary>
    Task<long> GetMyUnreadCountAsync();

    /// <summary>Marks one of the current user's notifications as read.</summary>
    Task MarkReadAsync(Guid id);

    /// <summary>Marks all of the current user's notifications as read.</summary>
    Task MarkAllReadAsync();

    /// <summary>Creates (enqueues) a notification for a target user. For use by other features.</summary>
    Task<NotificationDto> CreateAsync(CreateNotificationDto input);
}
