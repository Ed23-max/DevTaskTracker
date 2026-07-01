using System.Threading.Tasks;
using DevTracker.Access;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Guids;
using Volo.Abp.MultiTenancy;
using Volo.Abp.Timing;
using Volo.Abp.Users;

namespace DevTracker.Access;

/// <summary>
/// Default <see cref="IAuditRecorder"/> implementation persisting a
/// <see cref="PermissionAuditLog"/> per event, capturing the current user as actor,
/// the current tenant, and the current (normalized) time.
/// </summary>
public class AuditRecorder : IAuditRecorder
{
    private readonly IRepository<PermissionAuditLog, System.Guid> _repository;
    private readonly ICurrentUser _currentUser;
    private readonly ICurrentTenant _currentTenant;
    private readonly IGuidGenerator _guidGenerator;
    private readonly IClock _clock;

    public AuditRecorder(
        IRepository<PermissionAuditLog, System.Guid> repository,
        ICurrentUser currentUser,
        ICurrentTenant currentTenant,
        IGuidGenerator guidGenerator,
        IClock clock)
    {
        _repository = repository;
        _currentUser = currentUser;
        _currentTenant = currentTenant;
        _guidGenerator = guidGenerator;
        _clock = clock;
    }

    public async Task RecordAsync(string action, string targetType, string? targetId = null, string? dataJson = null)
    {
        var log = new PermissionAuditLog(
            _guidGenerator.Create(),
            _currentUser.Id,
            action,
            targetType,
            targetId,
            dataJson,
            _clock.Now,
            _currentTenant.Id);

        await _repository.InsertAsync(log, autoSave: true);
    }
}
