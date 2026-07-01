using DevTracker.Localization;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Localization;

namespace DevTracker.Permissions;

public class DevTrackerPermissionDefinitionProvider : PermissionDefinitionProvider
{
    public override void Define(IPermissionDefinitionContext context)
    {
        var myGroup = context.AddGroup(DevTrackerPermissions.GroupName);
        //Define your own permissions here. Example:
        //myGroup.AddPermission(DevTrackerPermissions.MyPermission1, L("Permission:MyPermission1"));
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<DevTrackerResource>(name);
    }
}
