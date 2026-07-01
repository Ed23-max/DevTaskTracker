using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Enums;
using DevTracker.Hierarchy;
using DevTracker.Localization;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Templates;

/// <summary>
/// Process-template (reusability) service. CRUD is inherited from <see cref="CrudAppService{TEntity,TGetOutputDto,TKey,TGetListInput,TCreateUpdateInput}"/>;
/// on top of it we add <see cref="CreateFromProcessAsync"/> (snapshot a live process into a
/// template) and <see cref="InstantiateAsync"/> (deep-copy a template onto a new project),
/// modelled after the existing clone pattern (RoleManagementAppService.CloneRoleAsync).
/// </summary>
[Authorize(TemplatesPermissions.Default)]
public class ProcessTemplateAppService :
    CrudAppService<
        ProcessTemplate,
        ProcessTemplateDto,
        Guid,
        GetProcessTemplateListInput,
        CreateUpdateProcessTemplateDto>,
    IProcessTemplateAppService
{
    private readonly IRepository<ProcessTemplateItem, Guid> _itemRepository;
    private readonly IRepository<Process, Guid> _processRepository;
    private readonly IRepository<Module, Guid> _moduleRepository;
    private readonly IRepository<WorkItem, Guid> _workItemRepository;

    public ProcessTemplateAppService(
        IRepository<ProcessTemplate, Guid> repository,
        IRepository<ProcessTemplateItem, Guid> itemRepository,
        IRepository<Process, Guid> processRepository,
        IRepository<Module, Guid> moduleRepository,
        IRepository<WorkItem, Guid> workItemRepository)
        : base(repository)
    {
        _itemRepository = itemRepository;
        _processRepository = processRepository;
        _moduleRepository = moduleRepository;
        _workItemRepository = workItemRepository;

        LocalizationResource = typeof(DevTrackerResource);
        GetPolicyName = TemplatesPermissions.Default;
        GetListPolicyName = TemplatesPermissions.Default;
        CreatePolicyName = TemplatesPermissions.Create;
        UpdatePolicyName = TemplatesPermissions.Update;
        DeletePolicyName = TemplatesPermissions.Delete;
    }

    protected override async Task<IQueryable<ProcessTemplate>> CreateFilteredQueryAsync(GetProcessTemplateListInput input)
    {
        var query = await base.CreateFilteredQueryAsync(input);
        return query
            .WhereIf(input.SourceProjectId.HasValue, x => x.SourceProjectId == input.SourceProjectId!.Value)
            .WhereIf(!input.Filter.IsNullOrWhiteSpace(), x => x.Name.Contains(input.Filter!));
    }

    // --- Populate the breakdown tree on read outputs -------------------------

    protected override async Task<ProcessTemplateDto> MapToGetOutputDtoAsync(ProcessTemplate entity)
    {
        var dto = await base.MapToGetOutputDtoAsync(entity);
        var items = await _itemRepository.GetListAsync(x => x.TemplateId == entity.Id);
        AttachItems(dto, items);
        return dto;
    }

    protected override async Task<List<ProcessTemplateDto>> MapToGetListOutputDtosAsync(List<ProcessTemplate> entities)
    {
        var dtos = await base.MapToGetListOutputDtosAsync(entities);
        var ids = entities.Select(e => e.Id).ToList();
        var items = await _itemRepository.GetListAsync(x => ids.Contains(x.TemplateId));
        foreach (var dto in dtos)
        {
            AttachItems(dto, items.Where(i => i.TemplateId == dto.Id).ToList());
        }
        return dtos;
    }

    private void AttachItems(ProcessTemplateDto dto, List<ProcessTemplateItem> items)
    {
        dto.Items = items
            .OrderBy(i => i.Order)
            .Select(i => ObjectMapper.Map<ProcessTemplateItem, ProcessTemplateItemDto>(i))
            .ToList();
        dto.ItemCount = dto.Items.Count;
    }

    // --- Capture a template from an existing process -------------------------

    [Authorize(TemplatesPermissions.Create)]
    public async Task<ProcessTemplateDto> CreateFromProcessAsync(CreateFromProcessInput input)
    {
        var process = await _processRepository.GetAsync(input.ProcessId);

        var template = new ProcessTemplate(
            GuidGenerator.Create(),
            input.Name,
            process.Description,
            process.ProjectId);

        var modules = (await _moduleRepository.GetListAsync(m => m.ProcessId == process.Id))
            .OrderBy(m => m.Order)
            .ToList();

        foreach (var module in modules)
        {
            // Module → root template item (null parent).
            var moduleItem = template.AddItem(
                GuidGenerator.Create(),
                module.Title,
                WorkItemType.Feature,
                module.Order,
                parentItemId: null,
                storyPoints: null,
                estimateMinutes: null);

            var workItems = (await _workItemRepository.GetListAsync(w => w.ModuleId == module.Id))
                .OrderBy(w => w.Order)
                .ToList();

            // workItemId → created template-item id (parents resolved before children).
            var mapped = new Dictionary<Guid, Guid>();
            var remaining = new List<WorkItem>(workItems);
            bool progress;
            do
            {
                progress = false;
                foreach (var wi in remaining.ToList())
                {
                    Guid parentTemplateItemId;
                    if (wi.ParentWorkItemId == null)
                    {
                        parentTemplateItemId = moduleItem.Id;
                    }
                    else if (mapped.TryGetValue(wi.ParentWorkItemId.Value, out var pid))
                    {
                        parentTemplateItemId = pid;
                    }
                    else
                    {
                        continue; // parent not placed yet (or lives in another module)
                    }

                    var ti = template.AddItem(
                        GuidGenerator.Create(),
                        wi.Title,
                        wi.Type,
                        wi.Order,
                        parentTemplateItemId,
                        wi.StoryPoints,
                        wi.AgreedEstimateMinutes ?? wi.OriginalEstimateMinutes);

                    mapped[wi.Id] = ti.Id;
                    remaining.Remove(wi);
                    progress = true;
                }
            }
            while (progress && remaining.Count > 0);

            // Any items whose parent lives outside this module attach at module root.
            foreach (var orphan in remaining)
            {
                template.AddItem(
                    GuidGenerator.Create(),
                    orphan.Title,
                    orphan.Type,
                    orphan.Order,
                    moduleItem.Id,
                    orphan.StoryPoints,
                    orphan.AgreedEstimateMinutes ?? orphan.OriginalEstimateMinutes);
            }
        }

        await Repository.InsertAsync(template, autoSave: true);
        return await MapToGetOutputDtoAsync(template);
    }

    // --- Instantiate a template onto a project -------------------------------

    [Authorize(TemplatesPermissions.Instantiate)]
    public async Task<ProcessInstantiationResultDto> InstantiateAsync(InstantiateTemplateInput input)
    {
        var template = await Repository.GetAsync(input.TemplateId);
        var items = (await _itemRepository.GetListAsync(x => x.TemplateId == template.Id))
            .OrderBy(i => i.Order)
            .ToList();

        // 1. Process (reset: Planning status, no dates).
        var process = new Process(
            GuidGenerator.Create(),
            input.ProjectId,
            template.Name,
            order: 0,
            status: ContainerStatus.Planning)
        {
            Description = template.Description
        };
        await _processRepository.InsertAsync(process, autoSave: true);

        // 2. Modules from root items.
        var itemModuleId = new Dictionary<Guid, Guid>();   // template-item id → owning module id
        var moduleByRootItem = new Dictionary<Guid, Guid>(); // root template-item id → module id
        var moduleCount = 0;
        foreach (var root in items.Where(i => i.ParentItemId == null).OrderBy(i => i.Order))
        {
            var module = new Module(
                GuidGenerator.Create(),
                input.ProjectId,
                process.Id,
                root.Title,
                root.Order,
                status: ContainerStatus.Planning);
            await _moduleRepository.InsertAsync(module, autoSave: true);
            moduleByRootItem[root.Id] = module.Id;
            moduleCount++;
        }

        // 3. Work items from non-root items (parents before children).
        var templateItemToWorkItemId = new Dictionary<Guid, Guid>();
        var remaining = items.Where(i => i.ParentItemId != null).OrderBy(i => i.Order).ToList();
        var workItemCount = 0;
        bool progress;
        do
        {
            progress = false;
            foreach (var it in remaining.ToList())
            {
                var parentId = it.ParentItemId!.Value;
                Guid moduleId;
                Guid? parentWorkItemId;

                if (moduleByRootItem.TryGetValue(parentId, out var directModuleId))
                {
                    // Parent is a module → top-level task in that module.
                    moduleId = directModuleId;
                    parentWorkItemId = null;
                }
                else if (templateItemToWorkItemId.TryGetValue(parentId, out var parentWiId))
                {
                    // Parent is another work item → subtask, inherits that item's module.
                    moduleId = itemModuleId[parentId];
                    parentWorkItemId = parentWiId;
                }
                else
                {
                    continue; // parent not created yet
                }

                // Reset per-instance state: ctor sets Status=Assigned, AssigneeId=null, dates=null.
                var workItem = new WorkItem(
                    GuidGenerator.Create(),
                    input.ProjectId,
                    moduleId,
                    it.Title,
                    it.Type,
                    parentWorkItemId: parentWorkItemId,
                    order: it.Order);

                // Preserve estimates/story points; leave actuals + negotiation empty.
                workItem.SetStoryPoints(it.StoryPoints);
                if (it.EstimateMinutes.HasValue)
                {
                    workItem.SetEstimate(it.EstimateMinutes, it.EstimateMinutes, null);
                }

                await _workItemRepository.InsertAsync(workItem, autoSave: true);
                templateItemToWorkItemId[it.Id] = workItem.Id;
                itemModuleId[it.Id] = moduleId;
                remaining.Remove(it);
                workItemCount++;
                progress = true;
            }
        }
        while (progress && remaining.Count > 0);

        return new ProcessInstantiationResultDto
        {
            ProcessId = process.Id,
            ModuleCount = moduleCount,
            WorkItemCount = workItemCount
        };
    }
}
