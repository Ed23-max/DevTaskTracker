using System;
using DevTracker.Common;

namespace DevTracker.Engagement;

/// <summary>
/// A named, reusable query definition saved by a user for a particular entity type
/// (e.g. WorkItem, Sprint). The query itself is stored as an opaque JSON blob that the
/// client interprets. Filters may be private to their owner or shared with the team.
/// </summary>
public class SavedFilter : DevTrackerAggregateRoot
{
    /// <summary>Owner of the saved filter. Cross-aggregate reference by id only.</summary>
    public virtual Guid UserId { get; protected set; }

    /// <summary>Display name of the filter.</summary>
    public virtual string Name { get; protected set; } = string.Empty;

    /// <summary>The kind of entity this filter targets (see <see cref="DevTrackerEntityTypes"/>).</summary>
    public virtual string EntityType { get; protected set; } = string.Empty;

    /// <summary>Serialized query definition (opaque to the server; interpreted by the client).</summary>
    public virtual string QueryJson { get; protected set; } = string.Empty;

    /// <summary>When true, the filter is visible to the whole team, not just its owner.</summary>
    public virtual bool IsShared { get; protected set; }

    protected SavedFilter()
    {
    }

    public SavedFilter(
        Guid id,
        Guid userId,
        string name,
        string entityType,
        string queryJson,
        bool isShared = false)
        : base(id)
    {
        UserId = userId;
        SetDetails(name, entityType, queryJson, isShared);
    }

    /// <summary>Updates the mutable details of the saved filter.</summary>
    public SavedFilter SetDetails(string name, string entityType, string queryJson, bool isShared)
    {
        Name = name ?? string.Empty;
        EntityType = entityType ?? string.Empty;
        QueryJson = queryJson ?? string.Empty;
        IsShared = isShared;
        return this;
    }
}
