using DevTracker.Localization;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Localization;

namespace DevTracker.Permissions;

/// <summary>
/// Registers the Walkthroughs permission group and its action matrix (view / create / update /
/// delete / record-notes). Role grants are managed centrally by integration (the seeder), not here.
/// This is a NEW, self-contained provider so the feature does not depend on the integrator to
/// define its permissions.
/// </summary>
public class WalkthroughPermissionDefinitionProvider : PermissionDefinitionProvider
{
    public override void Define(IPermissionDefinitionContext context)
    {
        var group = context.AddGroup(
            WalkthroughPermissions.GroupName,
            L("Permission:Walkthroughs"));

        var walkthroughs = group.AddPermission(
            WalkthroughPermissions.Default,
            L("Permission:Walkthroughs"));

        walkthroughs.AddChild(WalkthroughPermissions.Create, L("Permission:Walkthroughs.Create"));
        walkthroughs.AddChild(WalkthroughPermissions.Update, L("Permission:Walkthroughs.Update"));
        walkthroughs.AddChild(WalkthroughPermissions.Delete, L("Permission:Walkthroughs.Delete"));
        walkthroughs.AddChild(WalkthroughPermissions.RecordNotes, L("Permission:Walkthroughs.RecordNotes"));
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<DevTrackerResource>(name);
    }
}
