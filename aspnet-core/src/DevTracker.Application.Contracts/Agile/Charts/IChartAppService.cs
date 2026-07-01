using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using Volo.Abp.Application.Services;

namespace DevTracker.Agile.Charts;

public interface IChartAppService : IApplicationService
{
    /// <summary>
    /// Computes the daily burndown series for a sprint across its date range.
    /// </summary>
    Task<List<BurndownPointDto>> GetBurndownAsync(Guid sprintId);

    /// <summary>
    /// Computes committed vs completed points for each completed sprint of a project.
    /// </summary>
    Task<List<VelocityPointDto>> GetVelocityAsync(Guid projectId);
}
