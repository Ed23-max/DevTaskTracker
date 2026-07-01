using System;
using DevTracker.Common;
using Volo.Abp;

namespace DevTracker.Collaboration;

/// <summary>
/// An append-only audit entry describing something that happened to a DevTracker
/// record, targeted polymorphically via (<see cref="EntityType"/>, <see cref="EntityId"/>).
/// Entries are never updated or deleted once recorded.
/// </summary>
public class ActivityLog : DevTrackerAggregateRoot
{
    /// <summary>Kind of record the activity concerns (see <see cref="DevTrackerEntityTypes"/>).</summary>
    public virtual string EntityType { get; protected set; } = string.Empty;

    /// <summary>Id of the record the activity concerns.</summary>
    public virtual Guid EntityId { get; protected set; }

    /// <summary>The user who performed the action, if any (null for system actions).</summary>
    public virtual Guid? UserId { get; protected set; }

    /// <summary>Machine-readable action key (e.g. "Created", "StatusChanged").</summary>
    public virtual string Action { get; protected set; } = string.Empty;

    /// <summary>Optional JSON payload with structured details about the action.</summary>
    public virtual string? DataJson { get; protected set; }

    /// <summary>When the action occurred.</summary>
    public virtual DateTime Timestamp { get; protected set; }

    protected ActivityLog()
    {
    }

    public ActivityLog(
        Guid id,
        string entityType,
        Guid entityId,
        string action,
        Guid? userId,
        string? dataJson,
        DateTime timestamp)
        : base(id)
    {
        EntityType = Check.NotNullOrWhiteSpace(entityType, nameof(entityType), DevTrackerFieldLengths.NameMax);
        EntityId = entityId;
        Action = Check.NotNullOrWhiteSpace(action, nameof(action), DevTrackerFieldLengths.NameMax);
        UserId = userId;

        if (!string.IsNullOrWhiteSpace(dataJson))
        {
            Check.Length(dataJson, nameof(dataJson), DevTrackerFieldLengths.DescriptionMax);
        }

        DataJson = dataJson;
        Timestamp = timestamp;
    }
}
