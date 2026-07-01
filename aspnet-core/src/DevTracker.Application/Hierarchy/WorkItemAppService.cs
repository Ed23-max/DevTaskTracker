using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Enums;
using DevTracker.Localization;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Hierarchy;

[Authorize(HierarchyPermissions.WorkItems.Default)]
public class WorkItemAppService
    : CrudAppService<WorkItem, WorkItemDto, Guid, GetWorkItemListInput, CreateUpdateWorkItemDto>,
        IWorkItemAppService
{
    public WorkItemAppService(IRepository<WorkItem, Guid> repository)
        : base(repository)
    {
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

    [Authorize(HierarchyPermissions.WorkItems.Move)]
    public virtual async Task<WorkItemDto> ChangeStatusAsync(Guid id, WorkItemStatus target)
    {
        var requiredPolicy = ResolveMovePolicy(target);
        if (requiredPolicy != null)
        {
            await CheckPolicyAsync(requiredPolicy);
        }

        var entity = await Repository.GetAsync(id);
        entity.ChangeStatus(target);
        await Repository.UpdateAsync(entity, autoSave: true);

        return await MapToGetOutputDtoAsync(entity);
    }

    [Authorize(HierarchyPermissions.WorkItems.Assign)]
    public virtual async Task<WorkItemDto> AssignAsync(Guid id, Guid? assigneeId)
    {
        var entity = await Repository.GetAsync(id);
        entity.Assign(assigneeId);
        await Repository.UpdateAsync(entity, autoSave: true);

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
}
