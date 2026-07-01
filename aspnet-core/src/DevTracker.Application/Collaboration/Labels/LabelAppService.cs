using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Collaboration.Labels;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Collaboration.Labels;

[Authorize(CollaborationPermissions.Labels.Default)]
public class LabelAppService :
    CrudAppService<
        Label,
        LabelDto,
        Guid,
        LabelGetListInput,
        CreateUpdateLabelDto>,
    ILabelAppService
{
    private readonly IRepository<WorkItemLabel> _workItemLabelRepository;

    public LabelAppService(
        IRepository<Label, Guid> repository,
        IRepository<WorkItemLabel> workItemLabelRepository)
        : base(repository)
    {
        _workItemLabelRepository = workItemLabelRepository;

        GetPolicyName = CollaborationPermissions.Labels.Default;
        GetListPolicyName = CollaborationPermissions.Labels.Default;
        CreatePolicyName = CollaborationPermissions.Labels.Manage;
        UpdatePolicyName = CollaborationPermissions.Labels.Manage;
        DeletePolicyName = CollaborationPermissions.Labels.Manage;
    }

    protected override async Task<IQueryable<Label>> CreateFilteredQueryAsync(LabelGetListInput input)
    {
        var query = await Repository.GetQueryableAsync();

        return query
            .WhereIf(input.ProjectId.HasValue, x => x.ProjectId == input.ProjectId!.Value)
            .WhereIf(!string.IsNullOrWhiteSpace(input.Filter), x => x.Name.Contains(input.Filter!));
    }

    protected override Task<Label> MapToEntityAsync(CreateUpdateLabelDto createInput)
    {
        var label = new Label(
            GuidGenerator.Create(),
            createInput.ProjectId,
            createInput.Name,
            createInput.Color);

        return Task.FromResult(label);
    }

    protected override Task MapToEntityAsync(CreateUpdateLabelDto updateInput, Label entity)
    {
        entity.SetName(updateInput.Name);
        entity.SetColor(updateInput.Color);
        return Task.CompletedTask;
    }

    [Authorize(CollaborationPermissions.Labels.Manage)]
    public virtual async Task AssignToWorkItemAsync(AssignWorkItemLabelDto input)
    {
        // Ensure the label exists before linking.
        await Repository.GetAsync(input.LabelId);

        var exists = await _workItemLabelRepository.AnyAsync(
            x => x.WorkItemId == input.WorkItemId && x.LabelId == input.LabelId);

        if (exists)
        {
            return;
        }

        await _workItemLabelRepository.InsertAsync(
            new WorkItemLabel(input.WorkItemId, input.LabelId),
            autoSave: true);
    }

    [Authorize(CollaborationPermissions.Labels.Manage)]
    public virtual async Task RemoveFromWorkItemAsync(AssignWorkItemLabelDto input)
    {
        await _workItemLabelRepository.DeleteAsync(
            x => x.WorkItemId == input.WorkItemId && x.LabelId == input.LabelId,
            autoSave: true);
    }

    public virtual async Task<ListResultDto<LabelDto>> GetWorkItemLabelsAsync(Guid workItemId)
    {
        var linkQueryable = await _workItemLabelRepository.GetQueryableAsync();
        var labelQueryable = await Repository.GetQueryableAsync();

        var query =
            from link in linkQueryable
            join label in labelQueryable on link.LabelId equals label.Id
            where link.WorkItemId == workItemId
            select label;

        var labels = await AsyncExecuter.ToListAsync(query);

        return new ListResultDto<LabelDto>(
            ObjectMapper.Map<List<Label>, List<LabelDto>>(labels));
    }
}
