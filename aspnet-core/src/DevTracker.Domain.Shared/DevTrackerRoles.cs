namespace DevTracker;

/// <summary>
/// Canonical names of the twelve built-in DevTracker roles (see roles.md).
/// These constants are the single source of truth shared by role seeding,
/// authorization policies and any code that needs to reference a default role
/// by name. Custom (tenant-defined) roles are created at runtime and are NOT
/// listed here.
/// </summary>
public static class DevTrackerRoles
{
    /// <summary>Company-wide read-only visibility across every workspace/project.</summary>
    public const string Executive = "Executive";

    /// <summary>Full system access: users, roles, permissions, settings, workflows.</summary>
    public const string Administrator = "Administrator";

    /// <summary>Owns the product backlog: creates work, prioritizes, approves completed work.</summary>
    public const string ProductOwner = "ProductOwner";

    /// <summary>Manages assigned projects: sprints, milestones, assignments, reporting.</summary>
    public const string ProjectManager = "ProjectManager";

    /// <summary>Technical leadership: reviews PRs, approves dev work, moves tasks into Review.</summary>
    public const string TechLead = "TechLead";

    /// <summary>Implements work: creates/updates tasks, standups, time logs, comments, bugs.</summary>
    public const string Developer = "Developer";

    /// <summary>Quality assurance: executes test cases, approves testing, moves Testing to Done.</summary>
    public const string QAEngineer = "QAEngineer";

    /// <summary>UI/UX design: creates designs, uploads mockups, reviews UI work.</summary>
    public const string Designer = "Designer";

    /// <summary>Requirements and documentation: user stories, acceptance criteria.</summary>
    public const string BusinessAnalyst = "BusinessAnalyst";

    /// <summary>Support engineering: raises support tickets, escalates bugs.</summary>
    public const string Support = "Support";

    /// <summary>External client: views assigned projects/approved tasks, comments, uploads files.</summary>
    public const string Client = "Client";

    /// <summary>Very limited read-only access to explicitly shared resources.</summary>
    public const string Guest = "Guest";

    /// <summary>All twelve built-in role names, in seeding order.</summary>
    public static readonly string[] All =
    {
        Executive,
        Administrator,
        ProductOwner,
        ProjectManager,
        TechLead,
        Developer,
        QAEngineer,
        Designer,
        BusinessAnalyst,
        Support,
        Client,
        Guest
    };
}
