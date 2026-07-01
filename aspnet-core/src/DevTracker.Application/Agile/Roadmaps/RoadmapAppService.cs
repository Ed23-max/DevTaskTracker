using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Agile.Roadmaps;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Agile.Roadmaps;

[Authorize(AgilePermissions.Roadmaps.Default)]
public class RoadmapAppService :
    CrudAppService<
        Roadmap,
        RoadmapDto,
        Guid,
        RoadmapGetListInput,
        CreateUpdateRoadmapDto>,
    IRoadmapAppService
{
    public RoadmapAppService(IRepository<Roadmap, Guid> repository)
        : base(repository)
    {
        GetPolicyName = AgilePermissions.Roadmaps.Default;
        GetListPolicyName = AgilePermissions.Roadmaps.Default;
        CreatePolicyName = AgilePermissions.Roadmaps.Manage;
        UpdatePolicyName = AgilePermissions.Roadmaps.Manage;
        DeletePolicyName = AgilePermissions.Roadmaps.Manage;
    }

    protected override async Task<IQueryable<Roadmap>> CreateFilteredQueryAsync(RoadmapGetListInput input)
    {
        var query = await base.CreateFilteredQueryAsync(input);
        return query
            .WhereIf(input.ProjectId.HasValue, x => x.ProjectId == input.ProjectId!.Value);
    }

    protected override Roadmap MapToEntity(CreateUpdateRoadmapDto input)
    {
        var roadmap = new Roadmap(GuidGenerator.Create(), input.ProjectId, input.Title)
        {
            Description = input.Description,
            OwnerId = input.OwnerId
        };
        ApplyItems(input, roadmap);
        return roadmap;
    }

    protected override void MapToEntity(CreateUpdateRoadmapDto input, Roadmap roadmap)
    {
        roadmap.SetInfo(input.Title);
        roadmap.Description = input.Description;
        roadmap.OwnerId = input.OwnerId;
        roadmap.ClearItems();
        ApplyItems(input, roadmap);
    }

    private void ApplyItems(CreateUpdateRoadmapDto input, Roadmap roadmap)
    {
        foreach (var item in input.Items)
        {
            roadmap.AddItem(
                GuidGenerator.Create(),
                item.Title,
                item.StartDate,
                item.EndDate,
                item.Lane,
                item.WorkItemId);
        }
    }
}
