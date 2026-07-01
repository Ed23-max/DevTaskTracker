using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Collaboration;
using DevTracker.Enums;
using DevTracker.Hierarchy;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Logging.Abstractions;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Guids;
using Volo.Abp.Users;

namespace DevTracker.Engagement.Notifications;

/// <summary>
/// Central, resilient sink for delivery-workflow notifications. Encapsulates recipient
/// resolution (watchers + assignee + reporter) and notification persistence so that the
/// <see cref="WorkItemStatusChangedEventHandler"/> and the assignment path share one
/// implementation. Every public method swallows and logs its own exceptions: a failure to
/// notify must NEVER roll back or surface out of the business operation that triggered it.
/// Notifications are inserted directly through <see cref="IRepository{Notification}"/> (not
/// via <c>INotificationAppService.CreateAsync</c>) so no <c>Notifications.Manage</c>
/// permission is required of the acting user (a developer/QA moving a card rarely has it).
/// </summary>
public class WorkItemNotificationDispatcher : ITransientDependency
{
    private readonly IRepository<Notification, Guid> _notificationRepository;
    private readonly IRepository<WorkItem, Guid> _workItemRepository;
    private readonly IRepository<Watcher, Guid> _watcherRepository;
    private readonly IRepository<QaFeedback, Guid> _qaFeedbackRepository;
    private readonly IGuidGenerator _guidGenerator;
    private readonly ICurrentUser _currentUser;

    public ILogger<WorkItemNotificationDispatcher> Logger { get; set; }

    public WorkItemNotificationDispatcher(
        IRepository<Notification, Guid> notificationRepository,
        IRepository<WorkItem, Guid> workItemRepository,
        IRepository<Watcher, Guid> watcherRepository,
        IRepository<QaFeedback, Guid> qaFeedbackRepository,
        IGuidGenerator guidGenerator,
        ICurrentUser currentUser)
    {
        _notificationRepository = notificationRepository;
        _workItemRepository = workItemRepository;
        _watcherRepository = watcherRepository;
        _qaFeedbackRepository = qaFeedbackRepository;
        _guidGenerator = guidGenerator;
        _currentUser = currentUser;
        Logger = NullLogger<WorkItemNotificationDispatcher>.Instance;
    }

    /// <summary>
    /// Fan-out for a status transition. Mirrors the meeting.md triggers:
    /// <list type="bullet">
    /// <item>ReadyForTesting → notify the assigned QA (watchers + assignee, since there is no
    /// explicit QA assignment).</item>
    /// <item>InQa → InDevelopment (bug bounce) → notify the developer (assignee) with the latest
    /// QA feedback.</item>
    /// <item>QaCertified, or ReadyForProduction (the status a PO sign-off produces) → notify the
    /// watchers + reporter (creator) + assignee.</item>
    /// </list>
    /// </summary>
    public async Task HandleStatusChangeAsync(Guid workItemId, WorkItemStatus oldStatus, WorkItemStatus newStatus)
    {
        try
        {
            var item = await _workItemRepository.FindAsync(workItemId);
            if (item == null)
            {
                return;
            }

            var title = string.IsNullOrWhiteSpace(item.Title) ? "work item" : item.Title;
            var link = BuildLink(workItemId);
            var recipients = new HashSet<Guid>();
            string text;

            switch (newStatus)
            {
                case WorkItemStatus.ReadyForTesting:
                    // "Ready for Testing → notify the assigned QA." No explicit QA assignment
                    // exists, so route to the item's watchers plus its assignee (robust minimum).
                    await AddWatchersAsync(recipients, workItemId);
                    AddIfPresent(recipients, item.AssigneeId);
                    text = $"'{title}' is ready for testing.";
                    break;

                case WorkItemStatus.InDevelopment when oldStatus == WorkItemStatus.InQa:
                    // Bug bounce: return to the developer with QA's feedback attached.
                    AddIfPresent(recipients, item.AssigneeId);
                    await AddWatchersAsync(recipients, workItemId);
                    var feedback = await GetLatestFeedbackAsync(workItemId);
                    text = feedback == null
                        ? $"'{title}' was bounced back to development by QA."
                        : $"'{title}' was bounced back to development by QA: {feedback}";
                    break;

                case WorkItemStatus.QaCertified:
                    await AddWatchersAsync(recipients, workItemId);
                    AddIfPresent(recipients, item.CreatorId);
                    AddIfPresent(recipients, item.AssigneeId);
                    text = $"'{title}' has been QA-certified.";
                    break;

                case WorkItemStatus.ReadyForProduction:
                    // The status a PO sign-off transitions the item into.
                    await AddWatchersAsync(recipients, workItemId);
                    AddIfPresent(recipients, item.CreatorId);
                    AddIfPresent(recipients, item.AssigneeId);
                    text = $"'{title}' has been signed off and is ready for production.";
                    break;

                default:
                    return; // No notification for this transition.
            }

            // Don't notify the actor about their own action.
            if (_currentUser.Id.HasValue)
            {
                recipients.Remove(_currentUser.Id.Value);
            }

            foreach (var userId in recipients)
            {
                await CreateAsync(userId, title, NotificationType.StatusChange, text, link);
            }
        }
        catch (Exception ex)
        {
            Logger.LogError(ex, "Failed to dispatch status-change notifications for work item {WorkItemId}", workItemId);
        }
    }

    /// <summary>
    /// Notify the newly assigned user that a work item was assigned to them.
    /// Called from the assignment path; resilient by contract.
    /// </summary>
    public async Task NotifyAssignedAsync(Guid workItemId, Guid assigneeId)
    {
        try
        {
            if (assigneeId == Guid.Empty || _currentUser.Id == assigneeId)
            {
                return; // Nothing to do / don't notify self on self-assign.
            }

            var item = await _workItemRepository.FindAsync(workItemId);
            if (item == null)
            {
                return;
            }

            var title = string.IsNullOrWhiteSpace(item.Title) ? "work item" : item.Title;
            await CreateAsync(
                assigneeId,
                title,
                NotificationType.Assignment,
                $"'{title}' was assigned to you.",
                BuildLink(workItemId));
        }
        catch (Exception ex)
        {
            Logger.LogError(ex, "Failed to dispatch assignment notification for work item {WorkItemId}", workItemId);
        }
    }

    private async Task AddWatchersAsync(HashSet<Guid> recipients, Guid workItemId)
    {
        var watchers = await _watcherRepository.GetListAsync(
            w => w.EntityType == DevTrackerEntityTypes.WorkItem && w.EntityId == workItemId);

        foreach (var watcher in watchers)
        {
            AddIfPresent(recipients, watcher.UserId);
        }
    }

    private async Task<string?> GetLatestFeedbackAsync(Guid workItemId)
    {
        var list = await _qaFeedbackRepository.GetListAsync(f => f.WorkItemId == workItemId);
        var latest = list.OrderByDescending(f => f.CreationTime).FirstOrDefault();
        return latest?.Text;
    }

    private async Task CreateAsync(Guid userId, string title, NotificationType type, string text, string link)
    {
        var notification = new Notification(
            _guidGenerator.Create(),
            userId,
            title,
            type,
            Truncate(text, DevTrackerFieldLengths.ShortTextMax),
            link);

        await _notificationRepository.InsertAsync(notification, autoSave: true);
    }

    private static void AddIfPresent(HashSet<Guid> recipients, Guid? userId)
    {
        if (userId.HasValue && userId.Value != Guid.Empty)
        {
            recipients.Add(userId.Value);
        }
    }

    private static string BuildLink(Guid workItemId) => $"/work-items?workItemId={workItemId}";

    private static string Truncate(string value, int max)
        => value.Length <= max ? value : value.Substring(0, max);
}
