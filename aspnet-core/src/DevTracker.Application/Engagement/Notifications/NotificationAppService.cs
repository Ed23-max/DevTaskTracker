using System;
using System.Collections.Generic;
using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using DevTracker.Engagement.Notifications;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Users;

namespace DevTracker.Engagement.Notifications;

/// <summary>
/// Notification centre for the current user, plus a guarded enqueue entry point that other
/// features call to create notifications for a target user.
/// </summary>
public class NotificationAppService : DevTrackerAppService, INotificationAppService
{
    private readonly IRepository<Notification, Guid> _notificationRepository;

    public NotificationAppService(IRepository<Notification, Guid> notificationRepository)
    {
        _notificationRepository = notificationRepository;
    }

    [Authorize(EngagementPermissions.Notifications.Default)]
    public async Task<PagedResultDto<NotificationDto>> GetMyListAsync(NotificationGetListInput input)
    {
        var userId = CurrentUser.GetId();

        var query = await _notificationRepository.GetQueryableAsync();
        query = query.Where(x => x.UserId == userId);

        if (input.IsRead.HasValue)
        {
            query = query.Where(x => x.IsRead == input.IsRead.Value);
        }

        if (input.Type.HasValue)
        {
            query = query.Where(x => x.Type == input.Type.Value);
        }

        var totalCount = await AsyncExecuter.CountAsync(query);

        var sorting = string.IsNullOrWhiteSpace(input.Sorting)
            ? nameof(Notification.CreationTime) + " DESC"
            : input.Sorting;

        var items = await AsyncExecuter.ToListAsync(
            query.OrderBy(sorting).Skip(input.SkipCount).Take(input.MaxResultCount));

        return new PagedResultDto<NotificationDto>(
            totalCount,
            ObjectMapper.Map<List<Notification>, List<NotificationDto>>(items));
    }

    [Authorize(EngagementPermissions.Notifications.Default)]
    public async Task<long> GetMyUnreadCountAsync()
    {
        var userId = CurrentUser.GetId();
        return await _notificationRepository.CountAsync(x => x.UserId == userId && !x.IsRead);
    }

    [Authorize(EngagementPermissions.Notifications.Default)]
    public async Task MarkReadAsync(Guid id)
    {
        var userId = CurrentUser.GetId();

        var notification = await _notificationRepository.FirstOrDefaultAsync(
            x => x.Id == id && x.UserId == userId);

        if (notification == null)
        {
            throw new EntityNotFoundException(typeof(Notification), id);
        }

        if (!notification.IsRead)
        {
            notification.MarkRead();
            await _notificationRepository.UpdateAsync(notification, autoSave: true);
        }
    }

    [Authorize(EngagementPermissions.Notifications.Default)]
    public async Task MarkAllReadAsync()
    {
        var userId = CurrentUser.GetId();

        var query = await _notificationRepository.GetQueryableAsync();
        var unread = await AsyncExecuter.ToListAsync(
            query.Where(x => x.UserId == userId && !x.IsRead));

        if (unread.Count == 0)
        {
            return;
        }

        foreach (var notification in unread)
        {
            notification.MarkRead();
        }

        await _notificationRepository.UpdateManyAsync(unread, autoSave: true);
    }

    [Authorize(EngagementPermissions.Notifications.Manage)]
    public async Task<NotificationDto> CreateAsync(CreateNotificationDto input)
    {
        var notification = new Notification(
            GuidGenerator.Create(),
            input.UserId,
            input.Title,
            input.Type,
            input.Text,
            input.Link);

        await _notificationRepository.InsertAsync(notification, autoSave: true);

        return ObjectMapper.Map<Notification, NotificationDto>(notification);
    }
}
