using DevTracker.Localization;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Localization;

namespace DevTracker.Permissions;

/// <summary>
/// Registers the Git permission tree: a view permission on captured commit/push
/// activity plus a Manage child for administrative actions.
/// </summary>
public class GitPermissionDefinitionProvider : PermissionDefinitionProvider
{
    public override void Define(IPermissionDefinitionContext context)
    {
        var group = context.AddGroup(
            GitPermissions.GroupName,
            L("Permission:DevTracker.Git"));

        var commits = group.AddPermission(
            GitPermissions.Commits.Default,
            L($"Permission:{GitPermissions.Commits.Default}"));

        commits.AddChild(
            GitPermissions.Commits.Manage,
            L($"Permission:{GitPermissions.Commits.Manage}"));
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<DevTrackerResource>(name);
    }
}
