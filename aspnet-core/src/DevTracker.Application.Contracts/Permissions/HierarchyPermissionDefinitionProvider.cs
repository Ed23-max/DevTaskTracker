using DevTracker.Localization;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Localization;

namespace DevTracker.Permissions;

/// <summary>
/// Registers the Hierarchy permission tree: one child group per hierarchy level, each
/// carrying the full CRUD + lifecycle action matrix, plus the WorkItem workflow-move
/// permissions.
/// </summary>
public class HierarchyPermissionDefinitionProvider : PermissionDefinitionProvider
{
    public override void Define(IPermissionDefinitionContext context)
    {
        var group = context.AddGroup(
            HierarchyPermissions.GroupName,
            L("Permission:DevTracker.Hierarchy"));

        DefineContainerLevel(group, HierarchyPermissions.Workspaces.Default);
        DefineContainerLevel(group, HierarchyPermissions.Projects.Default);
        DefineContainerLevel(group, HierarchyPermissions.Processes.Default);
        DefineContainerLevel(group, HierarchyPermissions.Modules.Default);

        DefineWorkItems(group);

        group.AddPermission(HierarchyPermissions.ViewAll, L($"Permission:{HierarchyPermissions.ViewAll}"));
    }

    private static void DefineContainerLevel(PermissionGroupDefinition group, string defaultName)
    {
        var permission = group.AddPermission(defaultName, L($"Permission:{defaultName}"));
        AddStandardActions(permission, defaultName);
    }

    private static void DefineWorkItems(PermissionGroupDefinition group)
    {
        var defaultName = HierarchyPermissions.WorkItems.Default;
        var permission = group.AddPermission(defaultName, L($"Permission:{defaultName}"));
        AddStandardActions(permission, defaultName);

        AddChild(permission, HierarchyPermissions.WorkItems.Move);
        AddChild(permission, HierarchyPermissions.WorkItems.MoveToPending);
        AddChild(permission, HierarchyPermissions.WorkItems.MoveToInDevelopment);
        AddChild(permission, HierarchyPermissions.WorkItems.MoveToReadyForTesting);
        AddChild(permission, HierarchyPermissions.WorkItems.MoveToInQa);
        AddChild(permission, HierarchyPermissions.WorkItems.MoveToQaCertified);
        AddChild(permission, HierarchyPermissions.WorkItems.MoveToPoReview);
        AddChild(permission, HierarchyPermissions.WorkItems.MoveToReadyForProduction);
        AddChild(permission, HierarchyPermissions.WorkItems.MoveToDone);
        AddChild(permission, HierarchyPermissions.WorkItems.MarkDeveloperComplete);
        AddChild(permission, HierarchyPermissions.WorkItems.QaVerify);
        AddChild(permission, HierarchyPermissions.WorkItems.QaReject);
        AddChild(permission, HierarchyPermissions.WorkItems.PoSignOff);
        AddChild(permission, HierarchyPermissions.WorkItems.ProposeEstimate);
        AddChild(permission, HierarchyPermissions.WorkItems.AgreeEstimate);
        AddChild(permission, HierarchyPermissions.WorkItems.SetClientVisible);
    }

    private static void AddStandardActions(PermissionDefinition permission, string defaultName)
    {
        AddChild(permission, defaultName + ".Create");
        AddChild(permission, defaultName + ".Update");
        AddChild(permission, defaultName + ".Delete");
        AddChild(permission, defaultName + ".Assign");
        AddChild(permission, defaultName + ".Approve");
        AddChild(permission, defaultName + ".Reject");
        AddChild(permission, defaultName + ".Archive");
        AddChild(permission, defaultName + ".Restore");
        AddChild(permission, defaultName + ".Export");
        AddChild(permission, defaultName + ".Import");
        AddChild(permission, defaultName + ".ManagePermissions");
    }

    private static void AddChild(PermissionDefinition parent, string name)
    {
        parent.AddChild(name, L($"Permission:{name}"));
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<DevTrackerResource>(name);
    }
}
