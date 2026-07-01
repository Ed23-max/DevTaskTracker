using System;
using DevTracker.Enums;

namespace DevTracker.Hierarchy.Events;

/// <summary>
/// Local domain event raised when a <see cref="WorkItem"/> transitions between
/// workflow statuses. Consumed in-process via ABP's local event bus so other
/// handlers (activity logging, notifications, metrics) can react without the
/// aggregate depending on them.
/// </summary>
public record WorkItemStatusChangedEvent(
    Guid WorkItemId,
    Guid ProjectId,
    WorkItemStatus OldStatus,
    WorkItemStatus NewStatus);
