using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Collaboration;
using DevTracker.Enums;
using DevTracker.Localization;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Logging;
using Volo.Abp;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Json;

namespace DevTracker.Hierarchy;

[Authorize(HierarchyPermissions.WorkItems.Default)]
public class WorkItemAppService
    : CrudAppService<WorkItem, WorkItemDto, Guid, GetWorkItemListInput, CreateUpdateWorkItemDto>,
        IWorkItemAppService
{
    private const string WorkItemEntityType = "WorkItem";

    private readonly IRepository<ActivityLog, Guid> _activityLogRepository;
    private readonly IJsonSerializer _jsonSerializer;

    public WorkItemAppService(
        IRepository<WorkItem, Guid> repository,
        IRepository<ActivityLog, Guid> activityLogRepository,
        IJsonSerializer jsonSerializer)
        : base(repository)
    {
        _activityLogRepository = activityLogRepository;
        _jsonSerializer = jsonSerializer;
        LocalizationResource = typeof(DevTrackerResource);
        GetPolicyName = HierarchyPermissions.WorkItems.Default;
        GetListPolicyName = HierarchyPermissions.WorkItems.Default;
        CreatePolicyName = HierarchyPermissions.WorkItems.Create;
        UpdatePolicyName = HierarchyPermissions.WorkItems.Update;
        DeletePolicyName = HierarchyPermissions.WorkItems.Delete;
    }

    protected override async Task<IQueryable<WorkItem>> CreateFilteredQueryAsync(GetWorkItemListInput input)
    {
        var query = await base.CreateFilteredQueryAsync(input);
        return query
            .WhereIf(input.ProjectId.HasValue, x => x.ProjectId == input.ProjectId!.Value)
            .WhereIf(input.ModuleId.HasValue, x => x.ModuleId == input.ModuleId!.Value)
            .WhereIf(input.ParentWorkItemId.HasValue, x => x.ParentWorkItemId == input.ParentWorkItemId!.Value)
            .WhereIf(input.AssigneeId.HasValue, x => x.AssigneeId == input.AssigneeId!.Value)
            .WhereIf(input.SprintId.HasValue, x => x.SprintId == input.SprintId!.Value)
            .WhereIf(input.Type.HasValue, x => x.Type == input.Type!.Value)
            .WhereIf(input.Status.HasValue, x => x.Status == input.Status!.Value)
            .WhereIf(input.Priority.HasValue, x => x.Priority == input.Priority!.Value)
            .WhereIf(
                !input.Filter.IsNullOrWhiteSpace(),
                x => x.Title.Contains(input.Filter!) ||
                     (x.ExternalCode != null && x.ExternalCode.Contains(input.Filter!)));
    }

    public override async Task<WorkItemDto> CreateAsync(CreateUpdateWorkItemDto input)
    {
        var dto = await base.CreateAsync(input);

        await RecordActivityAsync(dto.Id, "Created", new
        {
            dto.Title,
            dto.Type,
            dto.Status,
            dto.Priority
        });

        return dto;
    }

    public override async Task<WorkItemDto> UpdateAsync(Guid id, CreateUpdateWorkItemDto input)
    {
        var dto = await base.UpdateAsync(id, input);

        await RecordActivityAsync(dto.Id, "Updated", new
        {
            dto.Title,
            dto.Status,
            dto.Priority
        });

        return dto;
    }

    [Authorize(HierarchyPermissions.WorkItems.Move)]
    public virtual async Task<WorkItemDto> ChangeStatusAsync(Guid id, WorkItemStatus target)
    {
        var requiredPolicy = ResolveMovePolicy(target);
        if (requiredPolicy != null)
        {
            await CheckPolicyAsync(requiredPolicy);
        }

        var entity = await Repository.GetAsync(id);
        var previousStatus = entity.Status;
        entity.ChangeStatus(target);
        await Repository.UpdateAsync(entity, autoSave: true);

        await RecordActivityAsync(entity.Id, "StatusChanged", new
        {
            From = previousStatus,
            To = entity.Status
        });

        return await MapToGetOutputDtoAsync(entity);
    }

    [Authorize(HierarchyPermissions.WorkItems.Assign)]
    public virtual async Task<WorkItemDto> AssignAsync(Guid id, Guid? assigneeId)
    {
        var entity = await Repository.GetAsync(id);
        var previousAssigneeId = entity.AssigneeId;
        entity.Assign(assigneeId);
        await Repository.UpdateAsync(entity, autoSave: true);

        await RecordActivityAsync(entity.Id, "Assigned", new
        {
            From = previousAssigneeId,
            To = entity.AssigneeId
        });

        return await MapToGetOutputDtoAsync(entity);
    }

    private static string? ResolveMovePolicy(WorkItemStatus target)
    {
        return target switch
        {
            WorkItemStatus.InProgress => HierarchyPermissions.WorkItems.MoveToInProgress,
            WorkItemStatus.Review => HierarchyPermissions.WorkItems.MoveToReview,
            WorkItemStatus.Testing => HierarchyPermissions.WorkItems.MoveToTesting,
            WorkItemStatus.Done => HierarchyPermissions.WorkItems.MoveToDone,
            WorkItemStatus.Released => HierarchyPermissions.WorkItems.MoveToReleased,
            _ => null
        };
    }

    /// <summary>
    /// Appends a best-effort <see cref="ActivityLog"/> entry for a work-item action. Activity
    /// recording is auxiliary: any failure is logged and swallowed so it never breaks the
    /// primary operation.
    /// </summary>
    private async Task RecordActivityAsync(Guid workItemId, string action, object? data)
    {
        try
        {
            var dataJson = data == null ? null : _jsonSerializer.Serialize(data);

            var entry = new ActivityLog(
                GuidGenerator.Create(),
                WorkItemEntityType,
                workItemId,
                action,
                CurrentUser.Id,
                dataJson,
                Clock.Now);

            await _activityLogRepository.InsertAsync(entry, autoSave: true);
        }
        catch (Exception ex)
        {
            Logger.LogWarning(
                ex,
                "Failed to record '{Action}' activity for work item {WorkItemId}",
                action,
                workItemId);
        }
    }
}
