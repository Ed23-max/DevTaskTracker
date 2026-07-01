namespace DevTracker.Permissions;

/// <summary>
/// Permission names for external reference links (titled URLs attached to work
/// items and processes). Lives under the Collaboration group so it appears
/// alongside comments, attachments and links in the permission UI.
/// </summary>
public static class ReferenceLinkPermissions
{
    public const string GroupName = CollaborationPermissions.GroupName;

    public static class ReferenceLinks
    {
        public const string Default = GroupName + ".ReferenceLinks";
        public const string Manage = Default + ".Manage";
    }
}
