using System;
using System.Collections.Generic;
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
using Volo.Abp.Users;

namespace DevTracker.Hierarchy;

[Authorize(HierarchyPermissions.WorkItems.Default)]
public class WorkItemAppService
    : CrudAppService<WorkItem, WorkItemDto, Guid, GetWorkItemListInput, CreateUpdateWorkItemDto>,
        IWorkItemAppService
{
    private const string WorkItemEntityType = "WorkItem";

    private readonly IRepository<ActivityLog, Guid> _activityLogRepository;
    private readonly IRepository<QaFeedback, Guid> _qaFeedbackRepository;
    private readonly IJsonSerializer _jsonSerializer;
    private readonly IWorkItemScopeProvider _scopeProvider;
    private readonly ProjectAccessGuard _accessGuard;

    public WorkItemAppService(
        IRepository<WorkItem, Guid> repository,
        IRepository<ActivityLog, Guid> activityLogRepository,
        IRepository<QaFeedback, Guid> qaFeedbackRepository,
        IJsonSerializer jsonSerializer,
        IWorkItemScopeProvider scopeProvider,
        ProjectAccessGuard accessGuard)
        : base(repository)
    {
        _activityLogRepository = activityLogRepository;
        _qaFeedbackRepository = qaFeedbackRepository;
        _jsonSerializer = jsonSerializer;
        _scopeProvider = scopeProvider;
        _accessGuard = accessGuard;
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

        // Server-side visibility scoping (Priority 5): a user without ViewAll sees only work
        // items in a project they may see (member/owner) or items assigned to them. The
        // AssigneeId query param (applied below) is a FILTER, never the security boundary.
        var scope = await _scopeProvider.GetScopeAsync();
        if (!scope.ViewAll)
        {
            var allowedProjectIds = scope.AllowedProjectIds;
            var currentUserId = scope.UserId;
            query = query.Where(x => allowedProjectIds.Contains(x.ProjectId) || x.AssigneeId == currentUserId);
        }

        // Client/Guest boundary (Priority 11): half-finished work must never reach a client;
        // restrict to client-visible items regardless of project membership.
        if (scope.ClientVisibleOnly)
        {
            query = query.Where(x => x.ClientVisible);
        }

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

    // Get-by-id (used by GetAsync and the base Update/Delete paths) must enforce the same
    // membership boundary as the list query — otherwise a foreign work item is readable/editable
    // by GUID. The list filter (CreateFilteredQueryAsync) does NOT cover this path.
    protected override async Task<WorkItem> GetEntityByIdAsync(Guid id)
    {
        var entity = await base.GetEntityByIdAsync(id);
        await _accessGuard.EnsureProjectAsync(entity.ProjectId);
        return entity;
    }

    // Loads a work item for a mutation action and enforces project membership. The custom
    // action methods below call Repository.GetAsync directly (bypassing GetEntityByIdAsync),
    // so they route through here instead.
    private async Task<WorkItem> GetScopedAsync(Guid id)
    {
        var entity = await Repository.GetAsync(id);
        await _accessGuard.EnsureProjectAsync(entity.ProjectId);
        return entity;
    }

    // Delete-by-id bypasses GetEntityByIdAsync in ABP, so guard it explicitly: a foreign work item
    // must not be deletable by GUID.
    protected override async Task DeleteByIdAsync(Guid id)
    {
        var entity = await Repository.GetAsync(id);
        await _accessGuard.EnsureProjectAsync(entity.ProjectId);
        await base.DeleteByIdAsync(id);
    }

    public override async Task<WorkItemDto> CreateAsync(CreateUpdateWorkItemDto input)
    {
        await _accessGuard.EnsureProjectAsync(input.ProjectId);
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
        // Guard both the target project the item would move into and (via GetEntityByIdAsync in
        // base.UpdateAsync) the project it currently lives in.
        await _accessGuard.EnsureProjectAsync(input.ProjectId);
        var dto = await base.UpdateAsync(id, input);

        await RecordActivityAsync(dto.Id, "Updated", new
        {
            dto.Title,
            dto.Status,
            dto.Priority
        });

        return dto;
    }

    // The PUT/update path maps Status straight onto the entity via AutoMapper (bypassing
    // ChangeStatus), so reconcile the completion markers here too — after the mapping, before save.
    protected override async Task MapToEntityAsync(CreateUpdateWorkItemDto updateInput, WorkItem entity)
    {
        await base.MapToEntityAsync(updateInput, entity);
        entity.SyncCompletionToStatus(CurrentUser.GetId(), Clock.Now);
    }

    [Authorize(HierarchyPermissions.WorkItems.Move)]
    public virtual async Task<WorkItemDto> ChangeStatusAsync(Guid id, WorkItemStatus target)
    {
        var requiredPolicy = ResolveMovePolicy(target);
        if (requiredPolicy != null)
        {
            await CheckPolicyAsync(requiredPolicy);
        }

        var entity = await GetScopedAsync(id);
        var previousStatus = entity.Status;
        entity.ChangeStatus(target);
        // Keep the two-sided completion markers consistent with the new pipeline position, so a
        // status advanced straight to Done (via the dropdown) can't show as "only developed".
        entity.SyncCompletionToStatus(CurrentUser.GetId(), Clock.Now);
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
        var entity = await GetScopedAsync(id);
        var previousAssigneeId = entity.AssigneeId;
        entity.Assign(assigneeId);
        await Repository.UpdateAsync(entity, autoSave: true);

        await RecordActivityAsync(entity.Id, "Assigned", new
        {
            From = previousAssigneeId,
            To = entity.AssigneeId
        });

        // P6: notify the newly assigned user. Resolved lazily so this integration-owned
        // service's constructor is unchanged; the dispatcher is resilient and never throws.
        if (assigneeId.HasValue && assigneeId != previousAssigneeId)
        {
            await LazyServiceProvider
                .LazyGetRequiredService<Engagement.Notifications.WorkItemNotificationDispatcher>()
                .NotifyAssignedAsync(entity.Id, assigneeId.Value);
        }

        return await MapToGetOutputDtoAsync(entity);
    }

    private static string? ResolveMovePolicy(WorkItemStatus target)
    {
        return target switch
        {
            WorkItemStatus.Pending => HierarchyPermissions.WorkItems.MoveToPending,
            WorkItemStatus.InDevelopment => HierarchyPermissions.WorkItems.MoveToInDevelopment,
            WorkItemStatus.ReadyForTesting => HierarchyPermissions.WorkItems.MoveToReadyForTesting,
            WorkItemStatus.InQa => HierarchyPermissions.WorkItems.MoveToInQa,
            WorkItemStatus.QaCertified => HierarchyPermissions.WorkItems.MoveToQaCertified,
            WorkItemStatus.PoReview => HierarchyPermissions.WorkItems.MoveToPoReview,
            WorkItemStatus.ReadyForProduction => HierarchyPermissions.WorkItems.MoveToReadyForProduction,
            WorkItemStatus.Done => HierarchyPermissions.WorkItems.MoveToDone,
            _ => null
        };
    }

    // --- Two-sided completion + estimate negotiation + client-visibility ------

    [Authorize(HierarchyPermissions.WorkItems.MarkDeveloperComplete)]
    public virtual async Task<WorkItemDto> MarkDeveloperCompleteAsync(Guid id)
    {
        var entity = await GetScopedAsync(id);
        entity.MarkDeveloperComplete(CurrentUser.GetId(), Clock.Now);
        if (entity.Status == WorkItemStatus.InDevelopment)
        {
            entity.ChangeStatus(WorkItemStatus.ReadyForTesting);
        }
        await Repository.UpdateAsync(entity, autoSave: true);
        await RecordActivityAsync(entity.Id, "DeveloperCompleted", null);
        return await MapToGetOutputDtoAsync(entity);
    }

    [Authorize(HierarchyPermissions.WorkItems.QaVerify)]
    public virtual async Task<WorkItemDto> QaVerifyAsync(Guid id)
    {
        var entity = await GetScopedAsync(id);
        entity.QaVerify(CurrentUser.GetId(), Clock.Now);
        if (entity.Status == WorkItemStatus.InQa)
        {
            entity.ChangeStatus(WorkItemStatus.QaCertified);
        }
        await Repository.UpdateAsync(entity, autoSave: true);
        await RecordActivityAsync(entity.Id, "QaVerified", null);
        return await MapToGetOutputDtoAsync(entity);
    }

    [Authorize(HierarchyPermissions.WorkItems.QaReject)]
    public virtual async Task<WorkItemDto> QaRejectAsync(Guid id, QaRejectInput input)
    {
        if (input.Feedback.IsNullOrWhiteSpace())
        {
            throw new BusinessException(HierarchyErrorCodes.QaRejectionRequiresFeedback);
        }

        var entity = await GetScopedAsync(id);
        entity.QaReject(CurrentUser.GetId(), Clock.Now);
        if (entity.Status != WorkItemStatus.InDevelopment &&
            WorkItem.IsTransitionAllowed(entity.Status, WorkItemStatus.InDevelopment))
        {
            entity.ChangeStatus(WorkItemStatus.InDevelopment);
        }
        await Repository.UpdateAsync(entity, autoSave: true);

        await _qaFeedbackRepository.InsertAsync(
            new QaFeedback(GuidGenerator.Create(), entity.Id, CurrentUser.GetId(), input.Feedback!),
            autoSave: true);

        await RecordActivityAsync(entity.Id, "QaRejected", new { input.Feedback });
        return await MapToGetOutputDtoAsync(entity);
    }

    [Authorize(HierarchyPermissions.WorkItems.PoSignOff)]
    public virtual async Task<WorkItemDto> PoSignOffAsync(Guid id)
    {
        var entity = await GetScopedAsync(id);
        entity.PoSignOff(CurrentUser.GetId(), Clock.Now);
        if (entity.Status == WorkItemStatus.PoReview)
        {
            entity.ChangeStatus(WorkItemStatus.ReadyForProduction);
        }
        await Repository.UpdateAsync(entity, autoSave: true);
        await RecordActivityAsync(entity.Id, "PoSignedOff", null);
        return await MapToGetOutputDtoAsync(entity);
    }

    [Authorize(HierarchyPermissions.WorkItems.ProposeEstimate)]
    public virtual async Task<WorkItemDto> ProposeEstimateAsync(Guid id, EstimateInput input)
    {
        var entity = await GetScopedAsync(id);
        entity.ProposeEstimate(input.Minutes, CurrentUser.GetId(), Clock.Now);
        await Repository.UpdateAsync(entity, autoSave: true);
        await RecordActivityAsync(entity.Id, "EstimateProposed", new { input.Minutes });
        return await MapToGetOutputDtoAsync(entity);
    }

    [Authorize(HierarchyPermissions.WorkItems.AgreeEstimate)]
    public virtual async Task<WorkItemDto> AgreeEstimateAsync(Guid id, EstimateInput input)
    {
        var entity = await GetScopedAsync(id);
        entity.AgreeEstimate(input.Minutes, CurrentUser.GetId(), Clock.Now);
        await Repository.UpdateAsync(entity, autoSave: true);
        await RecordActivityAsync(entity.Id, "EstimateAgreed", new { input.Minutes });
        return await MapToGetOutputDtoAsync(entity);
    }

    [Authorize(HierarchyPermissions.WorkItems.SetClientVisible)]
    public virtual async Task<WorkItemDto> SetClientVisibleAsync(Guid id, bool visible)
    {
        var entity = await GetScopedAsync(id);
        entity.SetClientVisible(visible);
        await Repository.UpdateAsync(entity, autoSave: true);
        await RecordActivityAsync(entity.Id, visible ? "MadeClientVisible" : "MadeInternal", null);
        return await MapToGetOutputDtoAsync(entity);
    }

    public virtual async Task<List<QaFeedbackDto>> GetQaFeedbackAsync(Guid id)
    {
        await _accessGuard.EnsureEntityAsync(WorkItemEntityType, id);
        var list = await _qaFeedbackRepository.GetListAsync(x => x.WorkItemId == id);
        return list
            .OrderByDescending(x => x.CreationTime)
            .Select(x => new QaFeedbackDto
            {
                Id = x.Id,
                WorkItemId = x.WorkItemId,
                AuthorId = x.AuthorId,
                Text = x.Text,
                Resolved = x.Resolved,
                CreationTime = x.CreationTime
            })
            .ToList();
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
