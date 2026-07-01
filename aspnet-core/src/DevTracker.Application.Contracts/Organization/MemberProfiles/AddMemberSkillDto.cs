using System.ComponentModel.DataAnnotations;

namespace DevTracker.Organization.MemberProfiles;

public class AddMemberSkillDto
{
    [Required]
    [StringLength(DevTrackerFieldLengths.NameMax)]
    public string Name { get; set; } = string.Empty;

    [Range(1, 5)]
    public int Level { get; set; }
}
