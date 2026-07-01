using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Settings;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Linq;
using Volo.Abp.Settings;

namespace DevTracker.Hierarchy;

/// <summary>
/// Computes the two-sided, hierarchical progress roll-up (subtask → task → module → process →
/// project) entirely server-side, reflecting the two-sided truth of the delivery pipeline.
///
/// A work item contributes:
///   • 0%   when it is not developer-complete,
///   • the configurable partial-credit weight (default 50%) when DeveloperComplete but not QaVerified,
///   • 100% when QaVerified.
///
/// Two independent roll-ups are always exposed: <b>% Developed</b> (the builders' claim) and
/// <b>% Verified &amp; Validated</b> (QA's confirmation), plus a blended "credited" figure that
/// applies the partial-credit weight. Each is available count-based and weighted by
/// <em>agreed estimate minutes</em> when present, else story points, else item count.
///
/// Only leaf work items are counted as atomic contributors: a work item that is the parent of other
/// work items (a task with subtasks) is represented by its subtasks, which is exactly the
/// subtask → task roll-up. Leaves are grouped by <see cref="WorkItem.ModuleId"/> and mapped to
/// their process via <see cref="Module.ProcessId"/>.
/// </summary>
public class ProgressRollupService : ITransientDependency
{
    private readonly IRepository<WorkItem, Guid> _workItemRepository;
    private readonly IRepository<Module, Guid> _moduleRepository;
    private readonly ISettingProvider _settingProvider;
    private readonly IAsyncQueryableExecuter _asyncExecuter;

    public ProgressRollupService(
        IRepository<WorkItem, Guid> workItemRepository,
        IRepository<Module, Guid> moduleRepository,
        ISettingProvider settingProvider,
        IAsyncQueryableExecuter asyncExecuter)
    {
        _workItemRepository = workItemRepository;
        _moduleRepository = moduleRepository;
        _settingProvider = settingProvider;
        _asyncExecuter = asyncExecuter;
    }

    /// <summary>The ABP setting name backing the configurable partial-credit weight.</summary>
    public const string DeveloperCompleteWeightSetting = DevTrackerSettings.Progress.DeveloperCompleteWeight;

    /// <summary>
    /// Reads the configured partial-credit weight (0..1). Default 0.5. Values are clamped to [0,1].
    /// </summary>
    public async Task<double> GetDeveloperCompleteWeightAsync()
    {
        var weight = await _settingProvider.GetAsync<double>(DeveloperCompleteWeightSetting, 0.5d);
        return Math.Clamp(weight, 0d, 1d);
    }

    /// <summary>
    /// Full project roll-up: the overall two-sided progress plus a per-process breakdown.
    /// </summary>
    public async Task<ProjectProgressRollupDto> GetProjectRollupAsync(Guid projectId)
    {
        var weight = await GetDeveloperCompleteWeightAsync();

        var workItemQuery = await _workItemRepository.GetQueryableAsync();
        var items = await _asyncExecuter.ToListAsync(workItemQuery.Where(x => x.ProjectId == projectId));

        var moduleQuery = await _moduleRepository.GetQueryableAsync();
        var modules = await _asyncExecuter.ToListAsync(moduleQuery.Where(m => m.ProjectId == projectId));
        var moduleToProcess = modules.ToDictionary(m => m.Id, m => m.ProcessId);
        var moduleTitle = modules.ToDictionary(m => m.Id, m => m.Title);

        var leaves = GetLeafItems(items);

        var overall = Compute(projectId, "Project", null, leaves, weight);

        // Group leaves by their process (via the owning module). Leaves whose module is missing
        // still count toward the project overall but cannot be attributed to a process.
        var processGroups = leaves
            .Where(i => moduleToProcess.ContainsKey(i.ModuleId))
            .GroupBy(i => moduleToProcess[i.ModuleId]);

        var processes = new List<ProgressRollupDto>();
        foreach (var group in processGroups)
        {
            processes.Add(Compute(group.Key, "Process", null, group.ToList(), weight));
        }

        return new ProjectProgressRollupDto
        {
            ProjectId = projectId,
            Overall = overall,
            Processes = processes
                .OrderByDescending(p => p.TotalItems)
                .ToList()
        };
    }

    /// <summary>Roll-up for a single process (leaves whose module belongs to the process).</summary>
    public async Task<ProgressRollupDto> GetProcessRollupAsync(Guid processId)
    {
        var weight = await GetDeveloperCompleteWeightAsync();

        var moduleQuery = await _moduleRepository.GetQueryableAsync();
        var moduleIds = (await _asyncExecuter.ToListAsync(
                moduleQuery.Where(m => m.ProcessId == processId).Select(m => m.Id)))
            .ToHashSet();

        if (moduleIds.Count == 0)
        {
            return Compute(processId, "Process", null, new List<WorkItem>(), weight);
        }

        var workItemQuery = await _workItemRepository.GetQueryableAsync();
        var items = await _asyncExecuter.ToListAsync(workItemQuery.Where(x => moduleIds.Contains(x.ModuleId)));

        return Compute(processId, "Process", null, GetLeafItems(items), weight);
    }

    /// <summary>Roll-up for a single module.</summary>
    public async Task<ProgressRollupDto> GetModuleRollupAsync(Guid moduleId)
    {
        var weight = await GetDeveloperCompleteWeightAsync();

        var workItemQuery = await _workItemRepository.GetQueryableAsync();
        var items = await _asyncExecuter.ToListAsync(workItemQuery.Where(x => x.ModuleId == moduleId));

        return Compute(moduleId, "Module", null, GetLeafItems(items), weight);
    }

    /// <summary>
    /// Returns the atomic contributors: work items that are not the parent of any other work item.
    /// A task with subtasks is represented by its subtasks (subtask → task roll-up); a task without
    /// subtasks is itself a leaf.
    /// </summary>
    private static List<WorkItem> GetLeafItems(List<WorkItem> items)
    {
        var parentIds = items
            .Where(i => i.ParentWorkItemId.HasValue)
            .Select(i => i.ParentWorkItemId!.Value)
            .ToHashSet();

        return items.Where(i => !parentIds.Contains(i.Id)).ToList();
    }

    /// <summary>
    /// Per-item weight: agreed estimate minutes when present, else story points, else 1 (item count).
    /// </summary>
    private static double ItemWeight(WorkItem item)
    {
        if (item.AgreedEstimateMinutes.HasValue)
        {
            return item.AgreedEstimateMinutes.Value;
        }

        if (item.StoryPoints.HasValue)
        {
            return (double)item.StoryPoints.Value;
        }

        return 1d;
    }

    private static string ResolveWeightBasis(IReadOnlyCollection<WorkItem> leaves)
    {
        if (leaves.Any(i => i.AgreedEstimateMinutes.HasValue))
        {
            return "AgreedEstimateMinutes";
        }

        if (leaves.Any(i => i.StoryPoints.HasValue))
        {
            return "StoryPoints";
        }

        return "ItemCount";
    }

    /// <summary>
    /// Core roll-up computation over a set of leaf items. "Developed" counts items that are
    /// developer-complete (QA-verified implies developer-complete); "Verified" counts QA-verified
    /// items; "Credited" applies the partial-credit weight to developed-but-not-verified items.
    /// </summary>
    private static ProgressRollupDto Compute(
        Guid scopeId,
        string scopeType,
        string? scopeName,
        List<WorkItem> leaves,
        double developerCompleteWeight)
    {
        var dto = new ProgressRollupDto
        {
            ScopeId = scopeId,
            ScopeType = scopeType,
            ScopeName = scopeName,
            TotalItems = leaves.Count,
            WeightBasis = ResolveWeightBasis(leaves),
            DeveloperCompleteWeight = developerCompleteWeight
        };

        if (leaves.Count == 0)
        {
            return dto;
        }

        var developedCount = 0;
        var verifiedCount = 0;

        var totalWeight = 0d;
        var developedWeight = 0d;
        var verifiedWeight = 0d;
        var creditedWeight = 0d;

        foreach (var item in leaves)
        {
            var isVerified = item.QaVerified;
            var isDeveloped = item.DeveloperComplete || isVerified;
            var weight = ItemWeight(item);

            if (isDeveloped)
            {
                developedCount++;
                developedWeight += weight;
            }

            if (isVerified)
            {
                verifiedCount++;
                verifiedWeight += weight;
            }

            totalWeight += weight;

            // Credited: 100% when verified, partial when developed-not-verified, 0% otherwise.
            if (isVerified)
            {
                creditedWeight += weight;
            }
            else if (item.DeveloperComplete)
            {
                creditedWeight += weight * developerCompleteWeight;
            }
        }

        var total = leaves.Count;
        var devCompleteNotVerifiedCount = developedCount - verifiedCount;

        dto.DevelopedCount = developedCount;
        dto.VerifiedCount = verifiedCount;

        dto.PercentDeveloped = Pct(developedCount, total);
        dto.PercentVerified = Pct(verifiedCount, total);
        dto.PercentCredited = Round(
            total == 0
                ? 0d
                : (verifiedCount + developerCompleteWeight * devCompleteNotVerifiedCount) / total * 100d);

        dto.TotalWeight = Round(totalWeight);
        dto.WeightedPercentDeveloped = Pct(developedWeight, totalWeight);
        dto.WeightedPercentVerified = Pct(verifiedWeight, totalWeight);
        dto.WeightedPercentCredited = Pct(creditedWeight, totalWeight);

        return dto;
    }

    private static double Pct(double part, double whole)
        => whole <= 0d ? 0d : Round(part / whole * 100d);

    private static double Round(double value)
        => Math.Round(value, 2, MidpointRounding.AwayFromZero);
}
