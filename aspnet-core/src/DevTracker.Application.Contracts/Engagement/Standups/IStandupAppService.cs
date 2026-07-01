using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.Application.Services;

namespace DevTracker.Engagement.Standups;

/// <summary>Standup submission and retrieval for the current user and their team.</summary>
public interface IStandupAppService : IApplicationService
{
    /// <summary>Submits (upserts) the current user's standup for the given project and today's date.</summary>
    Task<StandupDto> SubmitAsync(SubmitStandupDto input);

    /// <summary>Returns the current user's standups, most recent first.</summary>
    Task<List<StandupDto>> GetMineAsync(Guid projectId);

    /// <summary>Returns all team standups for a project on a specific date.</summary>
    Task<List<StandupDto>> GetTeamAsync(Guid projectId, DateTime date);
}
