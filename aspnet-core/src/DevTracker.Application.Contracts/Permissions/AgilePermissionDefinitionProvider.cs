using DevTracker.Localization;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Localization;

namespace DevTracker.Permissions;

public class AgilePermissionDefinitionProvider : PermissionDefinitionProvider
{
    public override void Define(IPermissionDefinitionContext context)
    {
        var group = context.AddGroup(AgilePermissions.GroupName, L("Permission:Agile"));

        var sprints = group.AddPermission(AgilePermissions.Sprints.Default, L("Permission:Sprints"));
        sprints.AddChild(AgilePermissions.Sprints.Create, L("Permission:Sprints.Create"));
        sprints.AddChild(AgilePermissions.Sprints.Update, L("Permission:Sprints.Update"));
        sprints.AddChild(AgilePermissions.Sprints.Delete, L("Permission:Sprints.Delete"));
        sprints.AddChild(AgilePermissions.Sprints.Start, L("Permission:Sprints.Start"));
        sprints.AddChild(AgilePermissions.Sprints.Complete, L("Permission:Sprints.Complete"));
        sprints.AddChild(AgilePermissions.Sprints.Plan, L("Permission:Sprints.Plan"));

        var boards = group.AddPermission(AgilePermissions.Boards.Default, L("Permission:Boards"));
        boards.AddChild(AgilePermissions.Boards.Manage, L("Permission:Boards.Manage"));

        var milestones = group.AddPermission(AgilePermissions.Milestones.Default, L("Permission:Milestones"));
        milestones.AddChild(AgilePermissions.Milestones.Create, L("Permission:Milestones.Create"));
        milestones.AddChild(AgilePermissions.Milestones.Update, L("Permission:Milestones.Update"));
        milestones.AddChild(AgilePermissions.Milestones.Delete, L("Permission:Milestones.Delete"));

        var releases = group.AddPermission(AgilePermissions.Releases.Default, L("Permission:Releases"));
        releases.AddChild(AgilePermissions.Releases.Create, L("Permission:Releases.Create"));
        releases.AddChild(AgilePermissions.Releases.Update, L("Permission:Releases.Update"));
        releases.AddChild(AgilePermissions.Releases.Delete, L("Permission:Releases.Delete"));
        releases.AddChild(AgilePermissions.Releases.Release, L("Permission:Releases.Release"));
        releases.AddChild(AgilePermissions.Releases.Approve, L("Permission:Releases.Approve"));

        var goals = group.AddPermission(AgilePermissions.Goals.Default, L("Permission:Goals"));
        goals.AddChild(AgilePermissions.Goals.Manage, L("Permission:Goals.Manage"));

        var roadmaps = group.AddPermission(AgilePermissions.Roadmaps.Default, L("Permission:Roadmaps"));
        roadmaps.AddChild(AgilePermissions.Roadmaps.Manage, L("Permission:Roadmaps.Manage"));

        group.AddPermission(AgilePermissions.Charts.Default, L("Permission:Charts"));
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<DevTrackerResource>(name);
    }
}
