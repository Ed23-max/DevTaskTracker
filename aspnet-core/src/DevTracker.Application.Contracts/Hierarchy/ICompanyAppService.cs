using System;
using Volo.Abp.Application.Services;

namespace DevTracker.Hierarchy;

public interface ICompanyAppService
    : ICrudAppService<CompanyDto, Guid, GetCompanyListInput, CreateUpdateCompanyDto>
{
}
