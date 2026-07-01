using System;
using System.Threading.Tasks;
using DevTracker.Organization.Departments;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Organization;

[Authorize(OrganizationPermissions.Departments.Default)]
public class DepartmentAppService :
    CrudAppService<
        Department,
        DepartmentDto,
        Guid,
        PagedAndSortedResultRequestDto,
        CreateUpdateDepartmentDto>,
    IDepartmentAppService
{
    public DepartmentAppService(IRepository<Department, Guid> repository)
        : base(repository)
    {
        GetPolicyName = OrganizationPermissions.Departments.Default;
        GetListPolicyName = OrganizationPermissions.Departments.Default;
        CreatePolicyName = OrganizationPermissions.Departments.Create;
        UpdatePolicyName = OrganizationPermissions.Departments.Update;
        DeletePolicyName = OrganizationPermissions.Departments.Delete;
    }

    protected override Task<Department> MapToEntityAsync(CreateUpdateDepartmentDto createInput)
    {
        var department = new Department(GuidGenerator.Create(), createInput.Title, createInput.ParentDepartmentId)
        {
            Description = createInput.Description
        };
        return Task.FromResult(department);
    }

    protected override Task MapToEntityAsync(CreateUpdateDepartmentDto updateInput, Department entity)
    {
        entity.SetTitle(updateInput.Title);
        entity.SetParent(entity.Id, updateInput.ParentDepartmentId);
        entity.Description = updateInput.Description;
        return Task.CompletedTask;
    }
}
