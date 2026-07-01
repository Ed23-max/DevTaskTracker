namespace DevTracker.Organization;

/// <summary>
/// Business-exception error codes raised by the Organization aggregates. Codes are
/// namespaced so the API surfaces stable, localizable error identifiers.
/// </summary>
public static class OrganizationDomainErrorCodes
{
    public const string DepartmentCannotBeItsOwnParent = "DevTracker.Organization:DepartmentCannotBeItsOwnParent";
    public const string DuplicateTeamMember = "DevTracker.Organization:DuplicateTeamMember";
    public const string DuplicateProjectMembership = "DevTracker.Organization:DuplicateProjectMembership";
    public const string TeamMemberNotFound = "DevTracker.Organization:TeamMemberNotFound";
    public const string InvitationNotPending = "DevTracker.Organization:InvitationNotPending";
    public const string InvitationExpired = "DevTracker.Organization:InvitationExpired";
    public const string DuplicateSkill = "DevTracker.Organization:DuplicateSkill";
    public const string SkillNotFound = "DevTracker.Organization:SkillNotFound";
}
