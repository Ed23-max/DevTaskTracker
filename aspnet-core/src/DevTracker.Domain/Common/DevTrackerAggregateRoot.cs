using System;
using Volo.Abp.Domain.Entities.Auditing;
using Volo.Abp.MultiTenancy;

namespace DevTracker.Common;

/// <summary>
/// Base aggregate root shared by every level of the DevTracker hierarchy
/// (Workspace, Company, Project, Process, Module, Epic, Feature, Task, Subtask)
/// and by other top-level aggregates. Provides the concerns every level supports:
/// a title, a rich description, an owner and multi-tenancy, on top of ABP full
/// auditing (creation/modification/deletion tracking + soft delete).
///
/// Cross-aggregate references are made by <see cref="Guid"/> id (never by navigation
/// property) to keep aggregates independent and consistent with DDD boundaries.
/// </summary>
public abstract class DevTrackerAggregateRoot : FullAuditedAggregateRoot<Guid>, IMultiTenant
{
    /// <summary>Owning tenant (null for host-level records).</summary>
    public virtual Guid? TenantId { get; protected set; }

    /// <summary>Human-readable name/title of the record.</summary>
    public virtual string Title { get; protected set; } = string.Empty;

    /// <summary>Rich-text / Markdown description. Optional.</summary>
    public virtual string? Description { get; set; }

    /// <summary>The user who owns/is accountable for this record. Optional.</summary>
    public virtual Guid? OwnerId { get; set; }

    protected DevTrackerAggregateRoot()
    {
    }

    protected DevTrackerAggregateRoot(Guid id) : base(id)
    {
    }
}
