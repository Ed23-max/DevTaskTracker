using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.PermissionManagement;

namespace DevTracker.Access;

/// <summary>
/// Central, idempotent role → permission grant seeder implementing the RBAC matrix
/// from roles.md. It enumerates the permissions actually defined by the context
/// <c>PermissionDefinitionProvider</c>s at runtime, so it never references stale names
/// and automatically ignores permissions that don't exist. Grants override role names
/// (per roles.md: "Permissions should always override simple role names"). Runs after
/// <see cref="DevTrackerRoleDataSeedContributor"/> which creates the roles.
/// </summary>
public class DevTrackerRolePermissionDataSeedContributor : IDataSeedContributor, ITransientDependency
{
    // Group prefixes (verified against the *PermissionDefinitionProvider outputs).
    private const string H = "DevTracker.Hierarchy";
    private const string C = "DevTracker.Collaboration";
    private const string AG = "DevTracker.Agile";
    private const string O = "DevTracker.Organization";
    private const string E = "DevTracker.Engagement";

    // The ABP default admin role (the seeded admin user holds this) plus our own roles.
    private const string DefaultAdminRole = "admin";

    private readonly IPermissionDefinitionManager _permissionDefinitionManager;
    private readonly IPermissionDataSeeder _permissionDataSeeder;
    private readonly IPermissionManager _permissionManager;

    public DevTrackerRolePermissionDataSeedContributor(
        IPermissionDefinitionManager permissionDefinitionManager,
        IPermissionDataSeeder permissionDataSeeder,
        IPermissionManager permissionManager)
    {
        _permissionDefinitionManager = permissionDefinitionManager;
        _permissionDataSeeder = permissionDataSeeder;
        _permissionManager = permissionManager;
    }

    public async Task SeedAsync(DataSeedContext context)
    {
        var all = (await _permissionDefinitionManager.GetPermissionsAsync())
            .Select(p => p.Name)
            .Where(n => n.StartsWith("DevTracker."))
            .ToHashSet();

        // All permissions under a group/resource prefix (or the exact name).
        IEnumerable<string> Under(string prefix) =>
            all.Where(n => n == prefix || n.StartsWith(prefix + "."));

        // Read-only "view" roots: exactly DevTracker.<Group>.<Resource> (2 dots),
        // excluding the flat DevTracker.Access.* admin permissions.
        var viewRoots = all
            .Where(n => n.Count(ch => ch == '.') == 2 && !n.StartsWith("DevTracker.Access."))
            .ToList();

        // Hierarchy grant helpers.
        IEnumerable<string> HierarchyManageBut(params string[] excludedResources)
            => Under(H).Where(n => !n.EndsWith(".ManagePermissions")
                                   && !excludedResources.Any(r => n.StartsWith($"{H}.{r}")));

        IEnumerable<string> WorkItems(params string[] actions)
            => actions.Select(a => a == "" ? $"{H}.WorkItems" : $"{H}.WorkItems.{a}");

        // View (Default) for a set of hierarchy resources.
        IEnumerable<string> HView(params string[] resources)
            => resources.Select(r => $"{H}.{r}");

        var map = new Dictionary<string, IEnumerable<string>>
        {
            // Full system access.
            [DefaultAdminRole] = all,
            [DevTrackerRoles.Administrator] = all,

            // Company-wide read-only visibility.
            [DevTrackerRoles.Executive] = viewRoots
                .Concat(new[] { $"{E}.Standups.ViewAll", $"{H}.ViewAll" }),

            // Owns delivery scope: create/plan everything except system administration.
            [DevTrackerRoles.ProductOwner] = HierarchyManageBut("Workspaces")
                .Concat(HView("Workspaces"))
                .Concat(Under(AG))
                .Concat(Under(C))
                .Concat(new[] { $"{E}.Standups", $"{E}.Standups.ViewAll", $"{E}.Dashboards", $"{E}.Analytics" })
                .Concat(Under($"{E}.Reports"))
                .Concat(Under($"{E}.Notifications"))
                .Concat(Under($"{E}.SavedFilters"))
                .Concat(Under($"{O}.ProjectMemberships"))
                .Concat(new[] { $"{O}.Teams", $"{O}.Departments", $"{O}.MemberProfiles" }),

            // Manages assigned projects and their delivery. Deliberately does NOT hold
            // Hierarchy.ViewAll: per roles.md a Project Manager manages *assigned* projects, so their
            // visibility is scoped by ProjectMembership/ownership like a Developer's — not company-wide.
            [DevTrackerRoles.ProjectManager] = Under($"{H}.Projects")
                .Concat(Under($"{H}.Processes"))
                .Concat(Under($"{H}.Modules"))
                .Concat(WorkItems("", "Create", "Update", "Assign", "Approve", "Archive", "Restore",
                    "Move", "MoveToPending", "MoveToInDevelopment", "MoveToReadyForTesting", "MoveToInQa",
                    "MoveToQaCertified", "MoveToPoReview", "MoveToReadyForProduction", "MoveToDone",
                    "AgreeEstimate", "SetClientVisible"))
                .Concat(HView("Workspaces"))
                .Concat(Under(AG))
                .Concat(Under($"{O}.ProjectMemberships"))
                .Concat(Under($"{O}.Teams"))
                .Concat(new[] { $"{O}.Departments", $"{O}.MemberProfiles" })
                .Concat(Under(C))
                .Concat(new[] { $"{E}.Standups", $"{E}.Standups.ViewAll", $"{E}.Dashboards", $"{E}.Analytics" })
                .Concat(Under($"{E}.Reports"))
                .Concat(Under($"{E}.Notifications"))
                .Concat(Under($"{E}.SavedFilters")),

            // Technical leadership: assign/approve tech work, moves Review -> Testing.
            [DevTrackerRoles.TechLead] = WorkItems("", "Create", "Update", "Assign", "Approve", "Reject",
                    "Archive", "Restore", "Move", "MoveToPending", "MoveToInDevelopment",
                    "MoveToReadyForTesting", "MoveToInQa", "MoveToQaCertified", "MarkDeveloperComplete",
                    "ProposeEstimate", "AgreeEstimate")
                .Concat(new[] { $"{H}.ViewAll" })
                .Concat(HView("Projects", "Processes", "Modules"))
                .Concat(Under(C))
                .Concat(new[] { $"{E}.Standups", $"{E}.Standups.Submit", $"{E}.Standups.ViewAll",
                    $"{E}.Dashboards", $"{E}.Reports" })
                .Concat(Under($"{E}.Notifications"))
                .Concat(Under($"{E}.SavedFilters"))
                .Concat(Under($"{AG}.Boards"))
                .Concat(new[] { $"{AG}.Charts", $"{AG}.Sprints", $"{AG}.Sprints.Plan" }),

            // Individual contributor: Todo -> InProgress -> Review.
            [DevTrackerRoles.Developer] = WorkItems("", "Create", "Update", "Move", "MoveToPending",
                    "MoveToInDevelopment", "MoveToReadyForTesting", "MarkDeveloperComplete", "ProposeEstimate")
                .Concat(HView("Projects", "Processes", "Modules"))
                .Concat(Under($"{C}.Comments"))
                .Concat(Under($"{C}.Attachments"))
                .Concat(Under($"{C}.TimeLogs"))
                .Concat(Under($"{C}.Checklists"))
                .Concat(Under($"{C}.Labels"))
                .Concat(Under($"{C}.Links"))
                .Concat(Under($"{C}.Watchers"))
                .Concat(new[] { $"{C}.Activity" })
                .Concat(new[] { $"{E}.Standups", $"{E}.Standups.Submit", $"{E}.Dashboards" })
                .Concat(Under($"{E}.Notifications"))
                .Concat(Under($"{E}.SavedFilters"))
                .Concat(new[] { $"{AG}.Boards", $"{AG}.Sprints", $"{AG}.Charts" }),

            // Quality: Testing -> Done, rejects failed work, files bugs.
            [DevTrackerRoles.QAEngineer] = WorkItems("", "Create", "Update", "Reject", "Move", "MoveToInQa",
                    "MoveToQaCertified", "QaVerify", "QaReject")
                .Concat(new[] { $"{H}.ViewAll" })
                .Concat(HView("Projects", "Modules"))
                .Concat(Under($"{C}.Comments"))
                .Concat(Under($"{C}.Attachments"))
                .Concat(Under($"{C}.Labels"))
                .Concat(Under($"{C}.Watchers"))
                .Concat(Under($"{C}.Links"))
                .Concat(new[] { $"{C}.Activity" })
                .Concat(new[] { $"{E}.Standups", $"{E}.Dashboards" })
                .Concat(Under($"{E}.Notifications"))
                .Concat(new[] { $"{AG}.Boards", $"{AG}.Sprints", $"{AG}.Charts" }),

            // Design work items + mockups.
            [DevTrackerRoles.Designer] = WorkItems("", "Create", "Update")
                .Concat(HView("Projects", "Modules"))
                .Concat(Under($"{C}.Comments"))
                .Concat(Under($"{C}.Attachments"))
                .Concat(Under($"{C}.Checklists"))
                .Concat(Under($"{C}.Labels"))
                .Concat(Under($"{C}.Watchers"))
                .Concat(new[] { $"{C}.Activity", $"{E}.Dashboards" })
                .Concat(Under($"{E}.Notifications")),

            // Requirements, user stories, acceptance criteria, docs.
            [DevTrackerRoles.BusinessAnalyst] = WorkItems("", "Create", "Update")
                .Concat(HView("Projects"))
                .Concat(Under($"{C}.Comments"))
                .Concat(Under($"{C}.Attachments"))
                .Concat(Under($"{C}.Checklists"))
                .Concat(new[] { $"{C}.Activity", $"{E}.Dashboards" })
                .Concat(Under($"{E}.SavedFilters"))
                .Concat(Under($"{E}.Notifications")),

            // Support tickets, escalate bugs.
            [DevTrackerRoles.Support] = WorkItems("", "Create")
                .Concat(HView("Projects"))
                .Concat(Under($"{C}.Comments"))
                .Concat(Under($"{C}.Attachments"))
                .Concat(Under($"{C}.Watchers"))
                .Concat(new[] { $"{C}.Activity" })
                .Concat(Under($"{E}.Notifications")),

            // External client: view approved work, comment, upload files.
            [DevTrackerRoles.Client] = new[]
            {
                $"{H}.Projects", $"{H}.WorkItems",
                $"{C}.Comments", $"{C}.Comments.Create",
                $"{C}.Attachments", $"{C}.Attachments.Create",
            }.Concat(Under($"{E}.Notifications")),

            // Guest: no global grants — access is via resource-scoped ResourceMember grants only.
            [DevTrackerRoles.Guest] = System.Array.Empty<string>(),
        };

        // --- Phase 2 grants (Walkthroughs, Templates, Git commits, Reference links) ---
        const string W = "DevTracker.Walkthroughs";
        const string T = "DevTracker.Templates";
        const string GIT = "DevTracker.Git.Commits";
        const string RL = "DevTracker.Collaboration.ReferenceLinks";
        void Add(string role, IEnumerable<string> perms)
        {
            if (map.TryGetValue(role, out var existing))
            {
                map[role] = existing.Concat(perms);
            }
        }
        // Project office / leads: full authoring of templates + walkthroughs; view commits + links.
        foreach (var role in new[] { DevTrackerRoles.ProductOwner, DevTrackerRoles.ProjectManager, DevTrackerRoles.TechLead })
        {
            Add(role, Under(W).Concat(Under(T)).Concat(Under(GIT)).Concat(Under(RL)));
        }
        // Builders: view commits/walkthroughs, manage reference links on their work.
        Add(DevTrackerRoles.Developer, Under(GIT).Concat(Under(RL)).Concat(new[] { W }));
        Add(DevTrackerRoles.QAEngineer, Under(GIT).Concat(Under(RL)));
        Add(DevTrackerRoles.Designer, new[] { RL, GIT });
        Add(DevTrackerRoles.BusinessAnalyst, new[] { RL, GIT });
        Add(DevTrackerRoles.Support, new[] { RL });
        // Executive oversight: view walkthroughs + templates (commits/links already via viewRoots).
        Add(DevTrackerRoles.Executive, new[] { W, T });

        foreach (var (roleName, permissions) in map)
        {
            // Keep only defined permissions; de-duplicate.
            var granted = permissions.Where(all.Contains).Distinct().ToList();
            if (granted.Count == 0)
            {
                continue;
            }

            await _permissionDataSeeder.SeedAsync(
                RolePermissionValueProvider.ProviderName,
                roleName,
                granted,
                context?.TenantId);
        }

        // The grant seeder only ADDS permissions; it never revokes. Explicitly strip permissions
        // that must NOT be held even if an earlier seed granted them. ProjectManager previously had
        // company-wide Hierarchy.ViewAll — revoke it so PMs are scoped to their assigned projects.
        await RevokeAsync(DevTrackerRoles.ProjectManager, $"{H}.ViewAll");
    }

    private async Task RevokeAsync(string roleName, string permissionName)
    {
        await _permissionManager.SetForRoleAsync(roleName, permissionName, false);
    }
}
