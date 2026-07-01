using DevTracker.Localization;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Localization;

namespace DevTracker.Permissions;

/// <summary>
/// Registers the Templates permission group and its permission tree. Discovered automatically
/// by ABP; the integrator grants these to the oversight/build-lead roles in the seeder.
/// </summary>
public class TemplatesPermissionDefinitionProvider : PermissionDefinitionProvider
{
    public override void Define(IPermissionDefinitionContext context)
    {
        var group = context.AddGroup(
            TemplatesPermissions.GroupName,
            L("Permission:Templates"));

        var templates = group.AddPermission(
            TemplatesPermissions.Default,
            L("Permission:Templates"));
        templates.AddChild(TemplatesPermissions.Create, L("Permission:Templates.Create"));
        templates.AddChild(TemplatesPermissions.Update, L("Permission:Templates.Update"));
        templates.AddChild(TemplatesPermissions.Delete, L("Permission:Templates.Delete"));
        templates.AddChild(TemplatesPermissions.Instantiate, L("Permission:Templates.Instantiate"));
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<DevTrackerResource>(name);
    }
}
