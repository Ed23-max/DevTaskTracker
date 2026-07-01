using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Services;

namespace DevTracker.Templates;

/// <summary>
/// Process-template (reusability) application service: CRUD over templates plus the two
/// distinctive operations — capturing a template from an existing process and instantiating a
/// template's breakdown onto a new project (deep copy with reset per-instance state).
/// </summary>
public interface IProcessTemplateAppService :
    ICrudAppService<
        ProcessTemplateDto,
        Guid,
        GetProcessTemplateListInput,
        CreateUpdateProcessTemplateDto>
{
    /// <summary>
    /// Snapshots a process (its modules + work-item tree) into a new reusable template.
    /// </summary>
    Task<ProcessTemplateDto> CreateFromProcessAsync(CreateFromProcessInput input);

    /// <summary>
    /// Deep-copies a template onto the target project: creates a Process, its Modules and
    /// WorkItems, preserving titles/types/order/estimates and resetting status/assignee/dates.
    /// </summary>
    Task<ProcessInstantiationResultDto> InstantiateAsync(InstantiateTemplateInput input);
}
