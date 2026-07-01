namespace DevTracker;

/// <summary>
/// Field length limits shared between domain entities (EF column sizing +
/// SetProperty guards) and application-layer FluentValidation rules, so both
/// enforce identical constraints.
/// </summary>
public static class DevTrackerFieldLengths
{
    public const int TitleMax = 256;
    public const int NameMax = 128;
    public const int ShortTextMax = 512;
    public const int DescriptionMax = 20000;
    public const int CommentMax = 10000;
    public const int CodeMax = 32;
    public const int ColorMax = 16;
    public const int UrlMax = 2048;
    public const int SlugMax = 160;
}

/// <summary>
/// Stable string keys identifying the kind of entity a polymorphic record
/// (Comment, Attachment, ActivityLog, Reaction, Watcher) is attached to.
/// Cross-cutting features reference a target by (EntityType, EntityId).
/// </summary>
public static class DevTrackerEntityTypes
{
    public const string Workspace = "Workspace";
    public const string Company = "Company";
    public const string Project = "Project";
    public const string Process = "Process";
    public const string Module = "Module";
    public const string WorkItem = "WorkItem"; // Epic/Feature/Task/Subtask/Bug/ChangeRequest/TechnicalDebt
    public const string Sprint = "Sprint";
    public const string Release = "Release";
    public const string Milestone = "Milestone";
    public const string Document = "Document";
    public const string Standup = "Standup";
}
