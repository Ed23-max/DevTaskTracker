using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace DevTracker.Organization;

/// <summary>
/// Lightweight, read-only user directory for pickers (owner/assignee/member
/// selection). Available to any authenticated user — unlike ABP's identity
/// management/lookup endpoints which require elevated permissions — so every role
/// can select people without holding user-management rights.
/// </summary>
public interface IUserDirectoryAppService : IApplicationService
{
    Task<ListResultDto<UserDirectoryItemDto>> GetListAsync(string? filter = null, int maxResultCount = 50);
}

public class UserDirectoryItemDto
{
    public Guid Id { get; set; }
    public string? UserName { get; set; }
    public string? Name { get; set; }
    public string? Surname { get; set; }
    public string? Email { get; set; }
}
