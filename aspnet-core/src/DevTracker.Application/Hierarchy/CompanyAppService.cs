using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Localization;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Hierarchy;

[Authorize(HierarchyPermissions.Companies.Default)]
public class CompanyAppService
    : CrudAppService<Company, CompanyDto, Guid, GetCompanyListInput, CreateUpdateCompanyDto>,
        ICompanyAppService
{
    public CompanyAppService(IRepository<Company, Guid> repository)
        : base(repository)
    {
        LocalizationResource = typeof(DevTrackerResource);
        GetPolicyName = HierarchyPermissions.Companies.Default;
        GetListPolicyName = HierarchyPermissions.Companies.Default;
        CreatePolicyName = HierarchyPermissions.Companies.Create;
        UpdatePolicyName = HierarchyPermissions.Companies.Update;
        DeletePolicyName = HierarchyPermissions.Companies.Delete;
    }

    protected override async Task<IQueryable<Company>> CreateFilteredQueryAsync(GetCompanyListInput input)
    {
        var query = await base.CreateFilteredQueryAsync(input);
        return query
            .WhereIf(input.WorkspaceId.HasValue, x => x.WorkspaceId == input.WorkspaceId!.Value)
            .WhereIf(input.Status.HasValue, x => x.Status == input.Status!.Value)
            .WhereIf(
                !input.Filter.IsNullOrWhiteSpace(),
                x => x.Title.Contains(input.Filter!));
    }
}
