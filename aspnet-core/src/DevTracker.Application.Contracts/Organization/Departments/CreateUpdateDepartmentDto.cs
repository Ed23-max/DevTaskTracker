using System;
using System.ComponentModel.DataAnnotations;

namespace DevTracker.Organization.Departments;

public class CreateUpdateDepartmentDto
{
    [Required]
    [StringLength(DevTrackerFieldLengths.TitleMax)]
    public string Title { get; set; } = string.Empty;

    [StringLength(DevTrackerFieldLengths.DescriptionMax)]
    public string? Description { get; set; }

    public Guid? ParentDepartmentId { get; set; }
}
