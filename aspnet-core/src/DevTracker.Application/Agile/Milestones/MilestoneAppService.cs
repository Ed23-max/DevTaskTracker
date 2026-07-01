using System;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Agile.Milestones;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Agile.Milestones;

[Authorize(AgilePermissions.Milestones.Default)]
public class MilestoneAppService :
    CrudAppService<
        Milestone,
        MilestoneDto,
        Guid,
        MilestoneGetListInput,
        CreateUpdateMilestoneDto>,
    IMilestoneAppService
{
    public MilestoneAppService(IRepository<Milestone, Guid> repository)
        : base(repository)
    {
        GetPolicyName = AgilePermissions.Milestones.Default;
        GetListPolicyName = AgilePermissions.Milestones.Default;
        CreatePolicyName = AgilePermissions.Milestones.Create;
        UpdatePolicyName = AgilePermissions.Milestones.Update;
        DeletePolicyName = AgilePermissions.Milestones.Delete;
    }

    protected override async Task<IQueryable<Milestone>> CreateFilteredQueryAsync(MilestoneGetListInput input)
    {
        var query = await base.CreateFilteredQueryAsync(input);
        return query
            .WhereIf(input.ProjectId.HasValue, x => x.ProjectId == input.ProjectId!.Value)
            .WhereIf(input.Status.HasValue, x => x.Status == input.Status!.Value);
    }

    protected override Milestone MapToEntity(CreateUpdateMilestoneDto input)
    {
        return new Milestone(GuidGenerator.Create(), input.ProjectId, input.Title, input.DueDate, input.Status)
        {
            Description = input.Description,
            OwnerId = input.OwnerId
        };
    }

    protected override void MapToEntity(CreateUpdateMilestoneDto input, Milestone milestone)
    {
        milestone.SetDetails(input.Title, input.DueDate, input.Status);
        milestone.Description = input.Description;
        milestone.OwnerId = input.OwnerId;
    }
}
