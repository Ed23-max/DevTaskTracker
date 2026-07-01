using DevTracker.Localization;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Localization;

namespace DevTracker.Permissions;

/// <summary>
/// Defines the reference-link permissions. Reuses the existing Collaboration
/// group if it has already been registered by another provider, otherwise
/// creates it — so provider evaluation order never matters.
/// </summary>
public class ReferenceLinkPermissionDefinitionProvider : PermissionDefinitionProvider
{
    public override void Define(IPermissionDefinitionContext context)
    {
        var group = context.GetGroupOrNull(ReferenceLinkPermissions.GroupName)
            ?? context.AddGroup(ReferenceLinkPermissions.GroupName, L("Permission:Collaboration"));

        var referenceLinks = group.AddPermission(
            ReferenceLinkPermissions.ReferenceLinks.Default, L("Permission:ReferenceLinks"));
        referenceLinks.AddChild(
            ReferenceLinkPermissions.ReferenceLinks.Manage, L("Permission:ReferenceLinks.Manage"));
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<DevTrackerResource>(name);
    }
}
