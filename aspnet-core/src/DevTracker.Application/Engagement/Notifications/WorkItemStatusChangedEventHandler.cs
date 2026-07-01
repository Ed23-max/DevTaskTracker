using System.Threading.Tasks;
using DevTracker.Hierarchy.Events;
using Volo.Abp.DependencyInjection;
using Volo.Abp.EventBus;

namespace DevTracker.Engagement.Notifications;

/// <summary>
/// Turns the domain's <see cref="WorkItemStatusChangedEvent"/> (published by the
/// <c>WorkItem</c> aggregate on every status transition) into in-app notifications for the
/// people who care about the change — the assigned QA on Ready-for-Testing, the developer on
/// a bug bounce, and watchers/reporter/assignee on QA-certification and PO sign-off.
/// Registered automatically by ABP because it implements
/// <see cref="ILocalEventHandler{TEvent}"/> and <see cref="ITransientDependency"/>.
/// All work is delegated to <see cref="WorkItemNotificationDispatcher"/>, which is resilient
/// and never throws, so a notification failure can never break the status transition.
/// </summary>
public class WorkItemStatusChangedEventHandler
    : ILocalEventHandler<WorkItemStatusChangedEvent>, ITransientDependency
{
    private readonly WorkItemNotificationDispatcher _dispatcher;

    public WorkItemStatusChangedEventHandler(WorkItemNotificationDispatcher dispatcher)
    {
        _dispatcher = dispatcher;
    }

    public Task HandleEventAsync(WorkItemStatusChangedEvent eventData)
    {
        return _dispatcher.HandleStatusChangeAsync(
            eventData.WorkItemId,
            eventData.OldStatus,
            eventData.NewStatus);
    }
}
