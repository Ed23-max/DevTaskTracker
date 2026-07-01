using System;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Organization.Departments;

public class DepartmentDto : FullAuditedEntityDto<Guid>
{
    public string Title { get; set; } = string.Empty;

    public string? Description { get; set; }

    public Guid? ParentDepartmentId { get; set; }

    public Guid? OwnerId { get; set; }
}
