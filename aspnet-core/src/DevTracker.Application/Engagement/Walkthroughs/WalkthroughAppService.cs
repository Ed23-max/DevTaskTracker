using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using DevTracker.Engagement;
using DevTracker.Enums;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Logging;
using Volo.Abp;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Users;

namespace DevTracker.Engagement.Walkthroughs;

/// <summary>
/// Manages weekly per-builder walkthrough sessions: CRUD over the <see cref="Walkthrough"/>
/// aggregate, recording session notes/outcomes, and notifying the reviewed builder whenever a
/// session is (re)scheduled. Notes navigation is eagerly loaded for reads.
/// </summary>
[Authorize(WalkthroughPermissions.Default)]
public class WalkthroughAppService :
    CrudAppService<
        Walkthrough,
        WalkthroughDto,
        Guid,
        GetWalkthroughListInput,
        CreateUpdateWalkthroughDto>,
    IWalkthroughAppService
{
    private readonly IRepository<Notification, Guid> _notificationRepository;

    public WalkthroughAppService(
        IRepository<Walkthrough, Guid> repository,
        IRepository<Notification, Guid> notificationRepository)
        : base(repository)
    {
        _notificationRepository = notificationRepository;

        GetPolicyName = WalkthroughPermissions.Default;
        GetListPolicyName = WalkthroughPermissions.Default;
        CreatePolicyName = WalkthroughPermissions.Create;
        UpdatePolicyName = WalkthroughPermissions.Update;
        DeletePolicyName = WalkthroughPermissions.Delete;
    }

    protected override async Task<IQueryable<Walkthrough>> CreateFilteredQueryAsync(GetWalkthroughListInput input)
    {
        var query = await Repository.WithDetailsAsync(x => x.Notes);

        return query
            .WhereIf(input.BuilderId.HasValue, x => x.BuilderId == input.BuilderId!.Value)
            .WhereIf(input.ProjectId.HasValue, x => x.ProjectId == input.ProjectId!.Value);
    }

    protected override async Task<Walkthrough> GetEntityByIdAsync(Guid id)
    {
        var query = await Repository.WithDetailsAsync(x => x.Notes);
        var walkthrough = await AsyncExecuter.FirstOrDefaultAsync(query.Where(x => x.Id == id));
        if (walkthrough == null)
        {
            throw new EntityNotFoundException(typeof(Walkthrough), id);
        }

        return walkthrough;
    }

    public override async Task<WalkthroughDto> CreateAsync(CreateUpdateWalkthroughDto input)
    {
        var dto = await base.CreateAsync(input);
        await NotifyBuilderAsync(dto);
        return dto;
    }

    public override async Task<WalkthroughDto> UpdateAsync(Guid id, CreateUpdateWalkthroughDto input)
    {
        var dto = await base.UpdateAsync(id, input);
        await NotifyBuilderAsync(dto);
        return dto;
    }

    protected override Task<Walkthrough> MapToEntityAsync(CreateUpdateWalkthroughDto createInput)
    {
        var walkthrough = new Walkthrough(
            GuidGenerator.Create(),
            createInput.Title,
            createInput.BuilderId,
            createInput.Cadence,
            createInput.ProjectId,
            createInput.ProcessId,
            createInput.NextSessionAt,
            createInput.DurationMinutes)
        {
            Description = createInput.Description
        };

        return Task.FromResult(walkthrough);
    }

    protected override Task MapToEntityAsync(CreateUpdateWalkthroughDto updateInput, Walkthrough entity)
    {
        entity.SetTitle(updateInput.Title);
        entity.SetCadence(updateInput.Cadence);
        entity.SetTarget(updateInput.BuilderId, updateInput.ProjectId, updateInput.ProcessId);
        entity.SetSchedule(updateInput.NextSessionAt, updateInput.DurationMinutes);
        entity.Description = updateInput.Description;
        return Task.CompletedTask;
    }

    [Authorize(WalkthroughPermissions.RecordNotes)]
    public virtual async Task<WalkthroughDto> AddNoteAsync(Guid walkthroughId, AddWalkthroughNoteDto input)
    {
        var walkthrough = await GetEntityByIdAsync(walkthroughId);
        walkthrough.AddNote(
            GuidGenerator.Create(),
            input.SessionDate,
            input.Notes,
            input.Outcome,
            CurrentUser.GetId());

        await Repository.UpdateAsync(walkthrough, autoSave: true);
        return await MapToGetOutputDtoAsync(walkthrough);
    }

    public virtual async Task<List<WalkthroughNoteDto>> GetNotesAsync(Guid id)
    {
        var walkthrough = await GetEntityByIdAsync(id);
        var notes = walkthrough.Notes
            .OrderByDescending(n => n.SessionDate)
            .ToList();

        return ObjectMapper.Map<List<WalkthroughNote>, List<WalkthroughNoteDto>>(notes);
    }

    /// <summary>
    /// Notifies the reviewed builder that a walkthrough with an upcoming session has been
    /// scheduled or rescheduled. Best-effort: a notification failure never fails the
    /// schedule/update operation.
    /// </summary>
    private async Task NotifyBuilderAsync(WalkthroughDto dto)
    {
        if (!dto.NextSessionAt.HasValue)
        {
            return;
        }

        try
        {
            var text = $"Your walkthrough \"{dto.Title}\" is scheduled for " +
                       $"{dto.NextSessionAt.Value:g} (~{dto.DurationMinutes} min, {dto.Cadence}).";

            var notification = new Notification(
                GuidGenerator.Create(),
                dto.BuilderId,
                "Walkthrough scheduled",
                NotificationType.System,
                text,
                "/walkthroughs");

            await _notificationRepository.InsertAsync(notification, autoSave: true);
        }
        catch (Exception ex)
        {
            Logger.LogWarning(ex, "Failed to create walkthrough schedule notification for builder {BuilderId}", dto.BuilderId);
        }
    }
}
