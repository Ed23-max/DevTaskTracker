using DevTracker.Localization;
using Volo.Abp.Authorization.Permissions;
using Volo.Abp.Localization;

namespace DevTracker.Permissions;

public class OrganizationPermissionDefinitionProvider : PermissionDefinitionProvider
{
    public override void Define(IPermissionDefinitionContext context)
    {
        var group = context.AddGroup(
            OrganizationPermissions.GroupName,
            L("Permission:Organization"));

        var departments = group.AddPermission(
            OrganizationPermissions.Departments.Default,
            L("Permission:Departments"));
        departments.AddChild(OrganizationPermissions.Departments.Create, L("Permission:Create"));
        departments.AddChild(OrganizationPermissions.Departments.Update, L("Permission:Update"));
        departments.AddChild(OrganizationPermissions.Departments.Delete, L("Permission:Delete"));

        var teams = group.AddPermission(
            OrganizationPermissions.Teams.Default,
            L("Permission:Teams"));
        teams.AddChild(OrganizationPermissions.Teams.Create, L("Permission:Create"));
        teams.AddChild(OrganizationPermissions.Teams.Update, L("Permission:Update"));
        teams.AddChild(OrganizationPermissions.Teams.Delete, L("Permission:Delete"));
        teams.AddChild(OrganizationPermissions.Teams.ManageMembers, L("Permission:ManageMembers"));

        var projectMemberships = group.AddPermission(
            OrganizationPermissions.ProjectMemberships.Default,
            L("Permission:ProjectMemberships"));
        projectMemberships.AddChild(OrganizationPermissions.ProjectMemberships.Create, L("Permission:Create"));
        projectMemberships.AddChild(OrganizationPermissions.ProjectMemberships.Delete, L("Permission:Delete"));
        projectMemberships.AddChild(OrganizationPermissions.ProjectMemberships.Assign, L("Permission:Assign"));

        var invitations = group.AddPermission(
            OrganizationPermissions.Invitations.Default,
            L("Permission:Invitations"));
        invitations.AddChild(OrganizationPermissions.Invitations.Create, L("Permission:Create"));
        invitations.AddChild(OrganizationPermissions.Invitations.Revoke, L("Permission:Revoke"));

        var memberProfiles = group.AddPermission(
            OrganizationPermissions.MemberProfiles.Default,
            L("Permission:MemberProfiles"));
        memberProfiles.AddChild(OrganizationPermissions.MemberProfiles.Update, L("Permission:Update"));
        memberProfiles.AddChild(OrganizationPermissions.MemberProfiles.ManageSkills, L("Permission:ManageSkills"));
    }

    private static LocalizableString L(string name)
    {
        return LocalizableString.Create<DevTrackerResource>(name);
    }
}
