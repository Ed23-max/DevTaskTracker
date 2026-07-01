using System.Linq;
using System.Linq.Dynamic.Core;
using System.Threading.Tasks;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Access;

/// <summary>
/// Read-only, paged access to the domain security audit log with optional filtering by
/// action and actor (roles.md "Audit"). Guarded by <see cref="AccessPermissions.ViewAuditLog"/>.
/// </summary>
[Authorize(AccessPermissions.ViewAuditLog)]
public class PermissionAuditAppService : DevTrackerAppService, IPermissionAuditAppService
{
    private readonly IRepository<PermissionAuditLog, System.Guid> _repository;

    public PermissionAuditAppService(IRepository<PermissionAuditLog, System.Guid> repository)
    {
        _repository = repository;
    }

    public async Task<PagedResultDto<PermissionAuditLogDto>> GetListAsync(PermissionAuditLogGetListInput input)
    {
        var queryable = await _repository.GetQueryableAsync();

        queryable = queryable
            .WhereIf(!string.IsNullOrWhiteSpace(input.Action), x => x.Action == input.Action)
            .WhereIf(input.ActorUserId.HasValue, x => x.ActorUserId == input.ActorUserId);

        var totalCount = await AsyncExecuter.CountAsync(queryable);

        var sorting = string.IsNullOrWhiteSpace(input.Sorting)
            ? nameof(PermissionAuditLog.Timestamp) + " DESC"
            : input.Sorting;

        queryable = queryable.OrderBy(sorting).PageBy(input);

        var items = await AsyncExecuter.ToListAsync(queryable);

        return new PagedResultDto<PermissionAuditLogDto>(
            totalCount,
            ObjectMapper.Map<System.Collections.Generic.List<PermissionAuditLog>, System.Collections.Generic.List<PermissionAuditLogDto>>(items));
    }
}
