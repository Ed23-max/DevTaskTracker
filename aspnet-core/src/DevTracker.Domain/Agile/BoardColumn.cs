using System;
using DevTracker.Enums;
using Volo.Abp;
using Volo.Abp.Domain.Entities;

namespace DevTracker.Agile;

/// <summary>
/// A single column on a <see cref="Board"/>. Maps a display column to a work-item
/// workflow status and optionally enforces a WIP limit. Child entity of the Board
/// aggregate.
/// </summary>
public class BoardColumn : Entity<Guid>
{
    /// <summary>The board this column belongs to.</summary>
    public virtual Guid BoardId { get; protected set; }

    /// <summary>Display name of the column.</summary>
    public virtual string Name { get; protected set; } = string.Empty;

    /// <summary>The work-item workflow status items in this column are considered to be in.</summary>
    public virtual WorkItemStatus MappedStatus { get; protected set; }

    /// <summary>Left-to-right ordering of the column on the board.</summary>
    public virtual int Order { get; protected set; }

    /// <summary>Optional work-in-progress limit for the column.</summary>
    public virtual int? WipLimit { get; protected set; }

    protected BoardColumn()
    {
    }

    public BoardColumn(
        Guid id,
        Guid boardId,
        string name,
        WorkItemStatus mappedStatus,
        int order,
        int? wipLimit = null)
        : base(id)
    {
        BoardId = boardId;
        Name = Check.NotNullOrWhiteSpace(name, nameof(name), DevTrackerFieldLengths.NameMax);
        MappedStatus = mappedStatus;
        Order = order;

        if (wipLimit.HasValue && wipLimit.Value < 0)
        {
            throw new BusinessException("DevTracker:Agile:NegativeWipLimit");
        }

        WipLimit = wipLimit;
    }
}
