using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Collaboration.Links;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Collaboration.Links;

[Authorize(CollaborationPermissions.Links.Default)]
public class WorkItemLinkAppService :
    CrudAppService<
        WorkItemLink,
        WorkItemLinkDto,
        Guid,
        WorkItemLinkGetListInput,
        CreateWorkItemLinkDto>,
    IWorkItemLinkAppService
{
    public WorkItemLinkAppService(IRepository<WorkItemLink, Guid> repository)
        : base(repository)
    {
        GetPolicyName = CollaborationPermissions.Links.Default;
        GetListPolicyName = CollaborationPermissions.Links.Default;
        CreatePolicyName = CollaborationPermissions.Links.Manage;
        UpdatePolicyName = CollaborationPermissions.Links.Manage;
        DeletePolicyName = CollaborationPermissions.Links.Manage;
    }

    protected override async Task<IQueryable<WorkItemLink>> CreateFilteredQueryAsync(WorkItemLinkGetListInput input)
    {
        var query = await Repository.GetQueryableAsync();

        return query
            .WhereIf(input.SourceWorkItemId.HasValue, x => x.SourceWorkItemId == input.SourceWorkItemId!.Value)
            .WhereIf(input.TargetWorkItemId.HasValue, x => x.TargetWorkItemId == input.TargetWorkItemId!.Value)
            .WhereIf(input.Type.HasValue, x => x.Type == input.Type!.Value);
    }

    [Authorize(CollaborationPermissions.Links.Manage)]
    public override async Task<WorkItemLinkDto> CreateAsync(CreateWorkItemLinkDto input)
    {
        if (input.SourceWorkItemId == input.TargetWorkItemId)
        {
            throw new BusinessException(DevTrackerCollaborationErrorCodes.SelfWorkItemLink);
        }

        var duplicate = await Repository.AnyAsync(x =>
            x.SourceWorkItemId == input.SourceWorkItemId &&
            x.TargetWorkItemId == input.TargetWorkItemId &&
            x.Type == input.Type);

        if (duplicate)
        {
            throw new BusinessException(DevTrackerCollaborationErrorCodes.DuplicateWorkItemLink);
        }

        var link = new WorkItemLink(
            GuidGenerator.Create(),
            input.SourceWorkItemId,
            input.TargetWorkItemId,
            input.Type);

        await Repository.InsertAsync(link, autoSave: true);

        return await MapToGetOutputDtoAsync(link);
    }
}
