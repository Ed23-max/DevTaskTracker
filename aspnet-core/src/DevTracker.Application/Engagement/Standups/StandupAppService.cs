using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Engagement.Standups;
using DevTracker.Hierarchy;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Users;

namespace DevTracker.Engagement.Standups;

/// <summary>
/// Standup submission and retrieval. A user submits at most one standup per project per day;
/// resubmitting the same day upserts the content.
/// </summary>
public class StandupAppService : DevTrackerAppService, IStandupAppService
{
    private readonly IRepository<Standup, Guid> _standupRepository;
    private readonly ProjectAccessGuard _accessGuard;

    public StandupAppService(IRepository<Standup, Guid> standupRepository, ProjectAccessGuard accessGuard)
    {
        _standupRepository = standupRepository;
        _accessGuard = accessGuard;
    }

    [Authorize(EngagementPermissions.Standups.Submit)]
    public async Task<StandupDto> SubmitAsync(SubmitStandupDto input)
    {
        await _accessGuard.EnsureProjectAsync(input.ProjectId);
        var userId = CurrentUser.GetId();
        var today = Clock.Now.Date;

        var existing = await _standupRepository.FirstOrDefaultAsync(
            x => x.ProjectId == input.ProjectId && x.UserId == userId && x.Date == today);

        Standup standup;
        if (existing == null)
        {
            standup = new Standup(
                GuidGenerator.Create(),
                input.ProjectId,
                userId,
                today,
                input.Yesterday,
                input.Today,
                input.Blockers);

            standup = await _standupRepository.InsertAsync(standup, autoSave: true);
        }
        else
        {
            existing.SetContent(input.Yesterday, input.Today, input.Blockers);
            standup = await _standupRepository.UpdateAsync(existing, autoSave: true);
        }

        return ObjectMapper.Map<Standup, StandupDto>(standup);
    }

    [Authorize(EngagementPermissions.Standups.Default)]
    public async Task<List<StandupDto>> GetMineAsync(Guid projectId)
    {
        var userId = CurrentUser.GetId();

        var query = await _standupRepository.GetQueryableAsync();
        var items = await AsyncExecuter.ToListAsync(
            query
                .Where(x => x.ProjectId == projectId && x.UserId == userId)
                .OrderByDescending(x => x.Date));

        return ObjectMapper.Map<List<Standup>, List<StandupDto>>(items);
    }

    [Authorize(EngagementPermissions.Standups.ViewAll)]
    public async Task<List<StandupDto>> GetTeamAsync(Guid projectId, DateTime date)
    {
        await _accessGuard.EnsureProjectAsync(projectId);
        var day = date.Date;

        var query = await _standupRepository.GetQueryableAsync();
        var items = await AsyncExecuter.ToListAsync(
            query
                .Where(x => x.ProjectId == projectId && x.Date == day)
                .OrderBy(x => x.UserId));

        return ObjectMapper.Map<List<Standup>, List<StandupDto>>(items);
    }
}
