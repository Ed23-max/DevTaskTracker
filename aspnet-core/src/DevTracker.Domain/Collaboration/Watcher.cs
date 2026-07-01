using System;
using DevTracker.Common;
using Volo.Abp;

namespace DevTracker.Collaboration;

/// <summary>
/// A subscription that makes a user "watch" any DevTracker record via the
/// polymorphic (<see cref="EntityType"/>, <see cref="EntityId"/>) target so they
/// receive notifications about it. Unique per (EntityType, EntityId, UserId).
/// </summary>
public class Watcher : DevTrackerAggregateRoot
{
    /// <summary>Kind of record being watched (see <see cref="DevTrackerEntityTypes"/>).</summary>
    public virtual string EntityType { get; protected set; } = string.Empty;

    /// <summary>Id of the watched record.</summary>
    public virtual Guid EntityId { get; protected set; }

    /// <summary>The watching user.</summary>
    public virtual Guid UserId { get; protected set; }

    protected Watcher()
    {
    }

    public Watcher(Guid id, string entityType, Guid entityId, Guid userId)
        : base(id)
    {
        EntityType = Check.NotNullOrWhiteSpace(entityType, nameof(entityType), DevTrackerFieldLengths.NameMax);
        EntityId = entityId;
        UserId = userId;
    }
}
