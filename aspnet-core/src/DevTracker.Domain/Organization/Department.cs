using System;
using DevTracker.Common;
using Volo.Abp;

namespace DevTracker.Organization;

/// <summary>
/// An organizational department. Departments self-nest via
/// <see cref="ParentDepartmentId"/> to form an arbitrary-depth org tree.
/// </summary>
public class Department : DevTrackerAggregateRoot
{
    /// <summary>Parent department in the org tree (null for a top-level department).</summary>
    public virtual Guid? ParentDepartmentId { get; protected set; }

    protected Department()
    {
    }

    public Department(Guid id, string title, Guid? parentDepartmentId = null)
        : base(id)
    {
        SetTitle(title);
        SetParent(id, parentDepartmentId);
    }

    public void SetTitle(string title)
    {
        Title = Check.NotNullOrWhiteSpace(title, nameof(title), DevTrackerFieldLengths.TitleMax);
    }

    /// <summary>Re-parents the department, preventing a department from being its own parent.</summary>
    public void SetParent(Guid selfId, Guid? parentDepartmentId)
    {
        if (parentDepartmentId.HasValue && parentDepartmentId.Value == selfId)
        {
            throw new BusinessException(OrganizationDomainErrorCodes.DepartmentCannotBeItsOwnParent);
        }

        ParentDepartmentId = parentDepartmentId;
    }
}
