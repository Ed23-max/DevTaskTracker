using System.Linq;
using System.Threading.Tasks;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Identity;

namespace DevTracker.Organization;

/// <summary>
/// Read-only user directory backing the app's people pickers. Authenticated-only
/// (no management permission required) so owners/assignees/members can be chosen
/// by any role.
/// </summary>
[Authorize]
public class UserDirectoryAppService : DevTrackerAppService, IUserDirectoryAppService
{
    private readonly IIdentityUserRepository _userRepository;

    public UserDirectoryAppService(IIdentityUserRepository userRepository)
    {
        _userRepository = userRepository;
    }

    public async Task<ListResultDto<UserDirectoryItemDto>> GetListAsync(
        string? filter = null,
        int maxResultCount = 50)
    {
        if (maxResultCount is <= 0 or > 100)
        {
            maxResultCount = 50;
        }

        var users = await _userRepository.GetListAsync(
            sorting: nameof(IdentityUser.UserName),
            maxResultCount: maxResultCount,
            skipCount: 0,
            filter: filter);

        var items = users
            .Select(u => new UserDirectoryItemDto
            {
                Id = u.Id,
                UserName = u.UserName,
                Name = u.Name,
                Surname = u.Surname,
                Email = u.Email,
            })
            .ToList();

        return new ListResultDto<UserDirectoryItemDto>(items);
    }
}
