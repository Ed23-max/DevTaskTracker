using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Services;

namespace DevTracker.Engagement.Dashboards;

/// <summary>Composed dashboard read models over the Hierarchy work items.</summary>
public interface IDashboardAppService : IApplicationService
{
    /// <summary>Returns the aggregated dashboard for a single project.</summary>
    Task<ProjectDashboardDto> GetProjectDashboardAsync(Guid projectId);
}
