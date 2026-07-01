using System;
using DevTracker.Common;
using Volo.Abp;

namespace DevTracker.Collaboration;

/// <summary>
/// An external reference: a titled URL (documentation, spec, design, ticket, …)
/// attached to any DevTracker record via the polymorphic
/// (<see cref="EntityType"/>, <see cref="EntityId"/>) target. Distinct from
/// <see cref="WorkItemLink"/> (which links work-item-to-work-item internally):
/// a <see cref="ReferenceLink"/> points at something outside the tracker so the
/// assignee has the context they need without chasing people.
/// </summary>
public class ReferenceLink : DevTrackerAggregateRoot
{
    /// <summary>Kind of record this reference targets (see <see cref="DevTrackerEntityTypes"/>).</summary>
    public virtual string EntityType { get; protected set; } = string.Empty;

    /// <summary>Id of the targeted record.</summary>
    public virtual Guid EntityId { get; protected set; }

    /// <summary>The external URL. Validated as an absolute URI.</summary>
    public virtual string Url { get; protected set; } = string.Empty;

    protected ReferenceLink()
    {
    }

    public ReferenceLink(
        Guid id,
        string entityType,
        Guid entityId,
        string title,
        string url)
        : base(id)
    {
        EntityType = Check.NotNullOrWhiteSpace(entityType, nameof(entityType), DevTrackerFieldLengths.NameMax);
        EntityId = entityId;
        SetDetails(title, url);
    }

    /// <summary>Update the display title and target URL (used by edit).</summary>
    public ReferenceLink SetDetails(string title, string url)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
        Url = ValidateUrl(url);
        return this;
    }

    private static string ValidateUrl(string url)
    {
        Check.NotNullOrWhiteSpace(url, nameof(url), DevTrackerFieldLengths.UrlMax);

        if (!Uri.TryCreate(url, UriKind.Absolute, out _))
        {
            throw new ArgumentException("Reference URL must be a valid absolute URL.", nameof(url));
        }

        return url;
    }
}
