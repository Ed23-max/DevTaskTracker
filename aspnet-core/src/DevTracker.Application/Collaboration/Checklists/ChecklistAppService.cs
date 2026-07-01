using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Collaboration.Checklists;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Collaboration.Checklists;

[Authorize(CollaborationPermissions.Checklists.Default)]
public class ChecklistAppService :
    CrudAppService<
        Checklist,
        ChecklistDto,
        Guid,
        ChecklistGetListInput,
        CreateUpdateChecklistDto>,
    IChecklistAppService
{
    public ChecklistAppService(IRepository<Checklist, Guid> repository)
        : base(repository)
    {
        GetPolicyName = CollaborationPermissions.Checklists.Default;
        GetListPolicyName = CollaborationPermissions.Checklists.Default;
        CreatePolicyName = CollaborationPermissions.Checklists.Manage;
        UpdatePolicyName = CollaborationPermissions.Checklists.Manage;
        DeletePolicyName = CollaborationPermissions.Checklists.Manage;
    }

    protected override async Task<IQueryable<Checklist>> CreateFilteredQueryAsync(ChecklistGetListInput input)
    {
        var query = await Repository.WithDetailsAsync(x => x.Items);

        return query.WhereIf(input.WorkItemId.HasValue, x => x.WorkItemId == input.WorkItemId!.Value);
    }

    protected override async Task<Checklist> GetEntityByIdAsync(Guid id)
    {
        var query = await Repository.WithDetailsAsync(x => x.Items);
        var checklist = await AsyncExecuter.FirstOrDefaultAsync(query.Where(x => x.Id == id));
        if (checklist == null)
        {
            throw new EntityNotFoundException(typeof(Checklist), id);
        }

        return checklist;
    }

    protected override Task<Checklist> MapToEntityAsync(CreateUpdateChecklistDto createInput)
    {
        var checklist = new Checklist(
            GuidGenerator.Create(),
            createInput.WorkItemId,
            createInput.Title);

        return Task.FromResult(checklist);
    }

    protected override Task MapToEntityAsync(CreateUpdateChecklistDto updateInput, Checklist entity)
    {
        entity.SetTitle(updateInput.Title);
        return Task.CompletedTask;
    }

    [Authorize(CollaborationPermissions.Checklists.Manage)]
    public virtual async Task<ChecklistDto> AddItemAsync(Guid id, CreateChecklistItemDto input)
    {
        var checklist = await GetEntityByIdAsync(id);
        checklist.AddItem(GuidGenerator.Create(), input.Text);
        await Repository.UpdateAsync(checklist, autoSave: true);
        return await MapToGetOutputDtoAsync(checklist);
    }

    [Authorize(CollaborationPermissions.Checklists.Manage)]
    public virtual async Task<ChecklistDto> ToggleItemAsync(Guid id, Guid itemId, ToggleChecklistItemDto input)
    {
        var checklist = await GetEntityByIdAsync(id);
        checklist.ToggleItem(itemId, input.IsDone);
        await Repository.UpdateAsync(checklist, autoSave: true);
        return await MapToGetOutputDtoAsync(checklist);
    }

    [Authorize(CollaborationPermissions.Checklists.Manage)]
    public virtual async Task<ChecklistDto> RemoveItemAsync(Guid id, Guid itemId)
    {
        var checklist = await GetEntityByIdAsync(id);
        checklist.RemoveItem(itemId);
        await Repository.UpdateAsync(checklist, autoSave: true);
        return await MapToGetOutputDtoAsync(checklist);
    }

    [Authorize(CollaborationPermissions.Checklists.Manage)]
    public virtual async Task<ChecklistDto> ReorderAsync(Guid id, ReorderChecklistDto input)
    {
        var checklist = await GetEntityByIdAsync(id);
        checklist.Reorder(input.OrderedItemIds);
        await Repository.UpdateAsync(checklist, autoSave: true);
        return await MapToGetOutputDtoAsync(checklist);
    }
}
