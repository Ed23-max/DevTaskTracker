using System;
using System.Threading.Tasks;
using DevTracker.Organization.Invitations;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Domain.Repositories;

namespace DevTracker.Organization;

[Authorize(OrganizationPermissions.Invitations.Default)]
public class InvitationAppService :
    ReadOnlyAppService<
        Invitation,
        InvitationDto,
        Guid,
        PagedAndSortedResultRequestDto>,
    IInvitationAppService
{
    private const int DefaultValidForDays = 7;

    private readonly IRepository<Invitation, Guid> _invitationRepository;

    public InvitationAppService(IRepository<Invitation, Guid> repository)
        : base(repository)
    {
        _invitationRepository = repository;
        GetPolicyName = OrganizationPermissions.Invitations.Default;
        GetListPolicyName = OrganizationPermissions.Invitations.Default;
    }

    [Authorize(OrganizationPermissions.Invitations.Create)]
    public async Task<InvitationDto> CreateAsync(CreateInvitationDto input)
    {
        var token = GenerateToken();
        var expiresAt = DateTime.UtcNow.AddDays(input.ValidForDays ?? DefaultValidForDays);

        var invitation = new Invitation(
            GuidGenerator.Create(),
            input.Email,
            token,
            expiresAt,
            input.ProjectId,
            input.TeamId,
            input.InvitedUserId);

        await _invitationRepository.InsertAsync(invitation, autoSave: true);
        return ObjectMapper.Map<Invitation, InvitationDto>(invitation);
    }

    public async Task<InvitationDto> AcceptAsync(string token)
    {
        var invitation = await _invitationRepository.FindAsync(x => x.Token == token);
        if (invitation == null)
        {
            throw new EntityNotFoundException(typeof(Invitation));
        }

        invitation.Accept(CurrentUser.Id);
        await _invitationRepository.UpdateAsync(invitation, autoSave: true);
        return ObjectMapper.Map<Invitation, InvitationDto>(invitation);
    }

    [Authorize(OrganizationPermissions.Invitations.Revoke)]
    public async Task<InvitationDto> RevokeAsync(Guid id)
    {
        var invitation = await _invitationRepository.GetAsync(id);
        invitation.Revoke();
        await _invitationRepository.UpdateAsync(invitation, autoSave: true);
        return ObjectMapper.Map<Invitation, InvitationDto>(invitation);
    }

    private string GenerateToken()
    {
        return GuidGenerator.Create().ToString("N") + GuidGenerator.Create().ToString("N");
    }
}
