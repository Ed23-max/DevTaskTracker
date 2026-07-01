using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace DevTracker.Access;

/// <summary>Read-only access to the domain security audit log. Requires ViewAuditLog.</summary>
public interface IPermissionAuditAppService : IApplicationService
{
    Task<PagedResultDto<PermissionAuditLogDto>> GetListAsync(PermissionAuditLogGetListInput input);
}
