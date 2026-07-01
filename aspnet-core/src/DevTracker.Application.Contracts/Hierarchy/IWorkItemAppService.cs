using System;
using System.Collections.Generic;
using System.Threading.Tasks;
using DevTracker.Enums;
using Volo.Abp.Application.Services;

namespace DevTracker.Hierarchy;

public interface IWorkItemAppService
    : ICrudAppService<WorkItemDto, Guid, GetWorkItemListInput, CreateUpdateWorkItemDto>
{
    /// <summary>Transitions a work item to <paramref name="target"/> honouring the delivery pipeline.</summary>
    Task<WorkItemDto> ChangeStatusAsync(Guid id, WorkItemStatus target);

    /// <summary>Assigns (or clears when null) the responsible user.</summary>
    Task<WorkItemDto> AssignAsync(Guid id, Guid? assigneeId);

    /// <summary>Builder marks their side complete (and advances to Ready for Testing when in development).</summary>
    Task<WorkItemDto> MarkDeveloperCompleteAsync(Guid id);

    /// <summary>QA confirms the item (advances In QA → QA Certified).</summary>
    Task<WorkItemDto> QaVerifyAsync(Guid id);

    /// <summary>QA rejects the item (bug bounce-back to In Development) with a required feedback note.</summary>
    Task<WorkItemDto> QaRejectAsync(Guid id, QaRejectInput input);

    /// <summary>Product Owner signs the item off for production.</summary>
    Task<WorkItemDto> PoSignOffAsync(Guid id);

    /// <summary>Builder proposes a time estimate.</summary>
    Task<WorkItemDto> ProposeEstimateAsync(Guid id, EstimateInput input);

    /// <summary>Project office agrees the estimate.</summary>
    Task<WorkItemDto> AgreeEstimateAsync(Guid id, EstimateInput input);

    /// <summary>Toggles whether the item is validated for client-facing exposure.</summary>
    Task<WorkItemDto> SetClientVisibleAsync(Guid id, bool visible);

    /// <summary>Lists the QA feedback (bug bounce-back notes) for a work item.</summary>
    Task<List<QaFeedbackDto>> GetQaFeedbackAsync(Guid id);
}
