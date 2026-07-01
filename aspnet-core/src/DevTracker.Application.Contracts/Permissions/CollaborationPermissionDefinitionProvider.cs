using DevTracker.Localization;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Localization;

namespace DevTracker.Permissions;

public class CollaborationPermissionDefinitionProvider : PermissionDefinitionProvider
{
    public override void Define(IPermissionDefinitionContext context)
    {
        var group = context.AddGroup(
            CollaborationPermissions.GroupName,
            L("Permission:Collaboration"));

        var comments = group.AddPermission(
            CollaborationPermissions.Comments.Default, L("Permission:Comments"));
        comments.AddChild(CollaborationPermissions.Comments.Create, L("Permission:Comments.Create"));
        comments.AddChild(CollaborationPermissions.Comments.Update, L("Permission:Comments.Update"));
        comments.AddChild(CollaborationPermissions.Comments.Delete, L("Permission:Comments.Delete"));

        var attachments = group.AddPermission(
            CollaborationPermissions.Attachments.Default, L("Permission:Attachments"));
        attachments.AddChild(CollaborationPermissions.Attachments.Create, L("Permission:Attachments.Create"));
        attachments.AddChild(CollaborationPermissions.Attachments.Delete, L("Permission:Attachments.Delete"));

        var checklists = group.AddPermission(
            CollaborationPermissions.Checklists.Default, L("Permission:Checklists"));
        checklists.AddChild(CollaborationPermissions.Checklists.Manage, L("Permission:Checklists.Manage"));

        var labels = group.AddPermission(
            CollaborationPermissions.Labels.Default, L("Permission:Labels"));
        labels.AddChild(CollaborationPermissions.Labels.Manage, L("Permission:Labels.Manage"));

        var links = group.AddPermission(
            CollaborationPermissions.Links.Default, L("Permission:Links"));
        links.AddChild(CollaborationPermissions.Links.Manage, L("Permission:Links.Manage"));

        var timeLogs = group.AddPermission(
            CollaborationPermissions.TimeLogs.Default, L("Permission:TimeLogs"));
        timeLogs.AddChild(CollaborationPermissions.TimeLogs.View, L("Permission:TimeLogs.View"));
        timeLogs.AddChild(CollaborationPermissions.TimeLogs.Create, L("Permission:TimeLogs.Create"));
        timeLogs.AddChild(CollaborationPermissions.TimeLogs.Update, L("Permission:TimeLogs.Update"));
        timeLogs.AddChild(CollaborationPermissions.TimeLogs.Delete, L("Permission:TimeLogs.Delete"));

        var watchers = group.AddPermission(
            CollaborationPermissions.Watchers.Default, L("Permission:Watchers"));
        watchers.AddChild(CollaborationPermissions.Watchers.Manage, L("Permission:Watchers.Manage"));

        group.AddPermission(CollaborationPermissions.Activity.Default, L("Permission:Activity"));
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<DevTrackerResource>(name);
    }
}
