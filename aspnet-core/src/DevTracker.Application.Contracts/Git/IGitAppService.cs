using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace DevTracker.Git;

/// <summary>
/// Read access to captured git commit/push activity: a filtered list (by work item,
/// project or author) and a per-developer activity feed.
/// </summary>
public interface IGitAppService : IApplicationService
{
    Task<PagedResultDto<CommitDto>> GetListAsync(GetCommitListInput input);

    Task<PagedResultDto<CommitDto>> GetDeveloperFeedAsync(GetDeveloperFeedInput input);
}
