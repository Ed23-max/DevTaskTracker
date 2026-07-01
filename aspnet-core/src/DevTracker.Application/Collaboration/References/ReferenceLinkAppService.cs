using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Collaboration.References;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Collaboration.References;

[Authorize(ReferenceLinkPermissions.ReferenceLinks.Default)]
public class ReferenceLinkAppService :
    CrudAppService<
        ReferenceLink,
        ReferenceLinkDto,
        Guid,
        ReferenceLinkGetListInput,
        CreateUpdateReferenceLinkDto>,
    IReferenceLinkAppService
{
    public ReferenceLinkAppService(IRepository<ReferenceLink, Guid> repository)
        : base(repository)
    {
        GetPolicyName = ReferenceLinkPermissions.ReferenceLinks.Default;
        GetListPolicyName = ReferenceLinkPermissions.ReferenceLinks.Default;
        CreatePolicyName = ReferenceLinkPermissions.ReferenceLinks.Manage;
        UpdatePolicyName = ReferenceLinkPermissions.ReferenceLinks.Manage;
        DeletePolicyName = ReferenceLinkPermissions.ReferenceLinks.Manage;
    }

    protected override async Task<IQueryable<ReferenceLink>> CreateFilteredQueryAsync(
        ReferenceLinkGetListInput input)
    {
        var query = await Repository.GetQueryableAsync();

        return query
            .WhereIf(!string.IsNullOrWhiteSpace(input.EntityType), x => x.EntityType == input.EntityType)
            .WhereIf(input.EntityId.HasValue, x => x.EntityId == input.EntityId!.Value);
    }

    public override async Task<ReferenceLinkDto> CreateAsync(CreateUpdateReferenceLinkDto input)
    {
        await CheckCreatePolicyAsync();

        var link = new ReferenceLink(
            GuidGenerator.Create(),
            input.EntityType,
            input.EntityId,
            input.Title,
            input.Url);

        await Repository.InsertAsync(link, autoSave: true);

        return await MapToGetOutputDtoAsync(link);
    }

    public override async Task<ReferenceLinkDto> UpdateAsync(Guid id, CreateUpdateReferenceLinkDto input)
    {
        await CheckUpdatePolicyAsync();

        var link = await Repository.GetAsync(id);
        link.SetDetails(input.Title, input.Url);
        await Repository.UpdateAsync(link, autoSave: true);

        return await MapToGetOutputDtoAsync(link);
    }
}
