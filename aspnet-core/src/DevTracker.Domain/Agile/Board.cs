using System;
using System.Collections.Generic;
using System.Linq;
using DevTracker.Common;
using DevTracker.Enums;
using Volo.Abp;

namespace DevTracker.Agile;

/// <summary>
/// A Kanban or Scrum board for a project. Owns an ordered set of
/// <see cref="BoardColumn"/> children mapping display columns to workflow statuses.
/// </summary>
public class Board : DevTrackerAggregateRoot
{
    /// <summary>The project this board belongs to (cross-aggregate reference by id).</summary>
    public virtual Guid ProjectId { get; protected set; }

    /// <summary>Methodology the board follows (Kanban/Scrum).</summary>
    public virtual BoardType Type { get; protected set; }

    /// <summary>Ordered columns of the board.</summary>
    public virtual List<BoardColumn> Columns { get; protected set; }

    protected Board()
    {
        Columns = new List<BoardColumn>();
    }

    public Board(Guid id, Guid projectId, string title, BoardType type)
        : base(id)
    {
        ProjectId = projectId;
        Type = type;
        Columns = new List<BoardColumn>();
        SetInfo(title, type);
    }

    public Board SetInfo(string title, BoardType type)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
        Type = type;
        return this;
    }

    public BoardColumn AddColumn(Guid id, string name, WorkItemStatus mappedStatus, int order, int? wipLimit = null)
    {
        if (Columns.Any(c => c.Id == id))
        {
            throw new BusinessException("DevTracker:Agile:DuplicateBoardColumn").WithData("Id", id);
        }

        var column = new BoardColumn(id, Id, name, mappedStatus, order, wipLimit);
        Columns.Add(column);
        return column;
    }

    public void ClearColumns()
    {
        Columns.Clear();
    }
}
