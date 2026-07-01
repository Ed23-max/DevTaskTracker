using DevTracker.Localization;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Localization;

namespace DevTracker.Permissions;

/// <summary>
/// Registers the Engagement permission group and its action matrix. Role grants
/// (which roles receive which permissions) are managed centrally by integration, not here.
/// </summary>
public class EngagementPermissionDefinitionProvider : PermissionDefinitionProvider
{
    public override void Define(IPermissionDefinitionContext context)
    {
        var group = context.AddGroup(
            EngagementPermissions.GroupName,
            L("Permission:Engagement"));

        var standups = group.AddPermission(
            EngagementPermissions.Standups.Default,
            L("Permission:Standups"));
        standups.AddChild(EngagementPermissions.Standups.Submit, L("Permission:Standups.Submit"));
        standups.AddChild(EngagementPermissions.Standups.ViewAll, L("Permission:Standups.ViewAll"));
        standups.AddChild(EngagementPermissions.Standups.Delete, L("Permission:Standups.Delete"));

        var notifications = group.AddPermission(
            EngagementPermissions.Notifications.Default,
            L("Permission:Notifications"));
        notifications.AddChild(EngagementPermissions.Notifications.Manage, L("Permission:Notifications.Manage"));

        var savedFilters = group.AddPermission(
            EngagementPermissions.SavedFilters.Default,
            L("Permission:SavedFilters"));
        savedFilters.AddChild(EngagementPermissions.SavedFilters.Manage, L("Permission:SavedFilters.Manage"));

        var reports = group.AddPermission(
            EngagementPermissions.Reports.Default,
            L("Permission:Reports"));
        reports.AddChild(EngagementPermissions.Reports.Export, L("Permission:Reports.Export"));

        group.AddPermission(
            EngagementPermissions.Dashboards.Default,
            L("Permission:Dashboards"));

        group.AddPermission(
            EngagementPermissions.Analytics.Default,
            L("Permission:Analytics"));
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<DevTrackerResource>(name);
    }
}
