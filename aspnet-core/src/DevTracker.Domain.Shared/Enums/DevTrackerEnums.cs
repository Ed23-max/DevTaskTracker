namespace DevTracker.Enums;

/// <summary>
/// Workflow states a work item (Epic/Feature/Task/Subtask/Bug/etc.) moves through.
/// Mirrors the RBAC workflow: Backlog -> Todo -> InProgress -> Review -> Testing -> Done -> Released.
/// Transitions are gated by permissions, not by hardcoded role checks.
/// </summary>
public enum WorkItemStatus : byte
{
    Backlog = 0,
    Todo = 1,
    InProgress = 2,
    Review = 3,
    Testing = 4,
    Done = 5,
    Released = 6
}

/// <summary>
/// Lifecycle status for hierarchy containers (Workspace, Company, Project, Process, Module).
/// </summary>
public enum ContainerStatus : byte
{
    Planning = 0,
    Active = 1,
    OnHold = 2,
    Completed = 3,
    Archived = 4,
    Cancelled = 5
}

/// <summary>
/// Priority applied to any work item. Ordered ascending in importance.
/// </summary>
public enum WorkItemPriority : byte
{
    Lowest = 0,
    Low = 1,
    Medium = 2,
    High = 3,
    Highest = 4,
    Critical = 5
}

/// <summary>
/// Severity, primarily for bugs and technical debt.
/// </summary>
public enum WorkItemSeverity : byte
{
    None = 0,
    Trivial = 1,
    Minor = 2,
    Major = 3,
    Critical = 4,
    Blocker = 5
}

/// <summary>
/// The kind of work item. Enables Bug Reports, Change Requests and Technical Debt
/// to reuse the same aggregate while remaining queryable/reportable by type.
/// </summary>
public enum WorkItemType : byte
{
    Epic = 0,
    Feature = 1,
    Task = 2,
    Subtask = 3,
    Bug = 4,
    ChangeRequest = 5,
    TechnicalDebt = 6,
    Spike = 7,
    Documentation = 8
}

/// <summary>
/// The nature of a relationship between two work items.
/// </summary>
public enum WorkItemLinkType : byte
{
    RelatedTo = 0,
    Blocks = 1,
    BlockedBy = 2,
    DependsOn = 3,
    DependencyOf = 4,
    Duplicates = 5,
    DuplicatedBy = 6,
    ParentOf = 7,
    ChildOf = 8
}
