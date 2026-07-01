namespace DevTracker.Permissions;

/// <summary>
/// Permission names for the process-template (reusability) bounded context. Governs template
/// CRUD plus the "instantiate onto a project" action (meeting.md "Reusability").
/// </summary>
public static class TemplatesPermissions
{
    public const string GroupName = "DevTracker.Templates";

    /// <summary>View process templates (resource root — no <c>.Default</c> suffix in the value).</summary>
    public const string Default = GroupName;
    public const string Create = Default + ".Create";
    public const string Update = Default + ".Update";
    public const string Delete = Default + ".Delete";

    /// <summary>Instantiate a template's structure onto a target project (deep copy).</summary>
    public const string Instantiate = Default + ".Instantiate";
}
