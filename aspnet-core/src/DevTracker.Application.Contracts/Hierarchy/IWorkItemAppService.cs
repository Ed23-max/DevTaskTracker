using System;
using System.Threading.Tasks;
using DevTracker.Enums;
using Volo.Abp.Application.Services;

namespace DevTracker.Hierarchy;

public interface IWorkItemAppService
    : ICrudAppService<WorkItemDto, Guid, GetWorkItemListInput, CreateUpdateWorkItemDto>
{
    /// <summary>Transitions a work item to <paramref name="target"/> honouring the workflow order.</summary>
    Task<WorkItemDto> ChangeStatusAsync(Guid id, WorkItemStatus target);

    /// <summary>Assigns (or clears when null) the responsible user.</summary>
    Task<WorkItemDto> AssignAsync(Guid id, Guid? assigneeId);
}
