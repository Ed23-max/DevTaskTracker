using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DevTracker.Hierarchy;
using Volo.Abp.Application.Services;

namespace DevTracker.Engagement.Reports;

/// <summary>
/// Read-model reporting computed from the Hierarchy work items of a project.
/// All aggregates are computed in memory after materializing the project's work items.
/// </summary>
public interface IReportAppService : IApplicationService
{
    /// <summary>Overall progress: totals, per-status counts, % done and the two-sided %developed/%verified.</summary>
    Task<ProjectProgressDto> GetProjectProgressAsync(Guid projectId);

    /// <summary>
    /// The two-sided hierarchical progress roll-up for a project (overall + per-process breakdown),
    /// distinguishing % Developed from % Verified &amp; Validated. For the management dashboard.
    /// </summary>
    Task<ProjectProgressRollupDto> GetProjectProgressRollupAsync(Guid projectId);

    /// <summary>Open work count and story points per assignee.</summary>
    Task<WorkloadDto> GetWorkloadAsync(Guid projectId);

    /// <summary>Work items past their due date that are not yet Done/Released.</summary>
    Task<List<OverdueItemDto>> GetOverdueAsync(Guid projectId);

    /// <summary>Approximate count of blocked items (currently Review/Testing).</summary>
    Task<BlockedItemsDto> GetBlockedAsync(Guid projectId);

    /// <summary>Full breakdown of work items by workflow status.</summary>
    Task<StatusBreakdownDto> GetStatusBreakdownAsync(Guid projectId);
}
