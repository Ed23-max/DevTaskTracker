using System;
using System.Threading.Tasks;
using DevTracker.Organization.Invitations;
using DevTracker.Permissions;
using Microsoft.AspNetCore.Authorization;
using Microsoft.Extensions.Logging;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;
using Volo.Abp.Domain.Entities;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Emailing;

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
    private readonly IEmailSender _emailSender;

    public InvitationAppService(
        IRepository<Invitation, Guid> repository,
        IEmailSender emailSender)
        : base(repository)
    {
        _invitationRepository = repository;
        _emailSender = emailSender;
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

        await TrySendInvitationEmailAsync(invitation);

        return ObjectMapper.Map<Invitation, InvitationDto>(invitation);
    }

    /// <summary>
    /// Accepts an invitation by its opaque token. Anonymous by design: an invited external
    /// user may not (yet) hold any DevTracker permission. If the caller is authenticated the
    /// invitation is bound to their user id; otherwise the pre-set <c>InvitedUserId</c> is kept.
    /// </summary>
    [AllowAnonymous]
    public async Task<InvitationDto> AcceptAsync(string token)
    {
        var invitation = await _invitationRepository.FindAsync(x => x.Token == token);
        if (invitation == null)
        {
            throw new EntityNotFoundException(typeof(Invitation));
        }

        // Accept() enforces Pending status and rejects expired tokens; passing the current
        // user id (null when anonymous) leaves any pre-resolved InvitedUserId intact.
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

    /// <summary>
    /// Best-effort invitation email. A missing/unconfigured SMTP setup (as in dev, where ABP
    /// uses a null/logging sender) must never fail invite creation, so the send is swallowed.
    /// </summary>
    private async Task TrySendInvitationEmailAsync(Invitation invitation)
    {
        try
        {
            var acceptLink = $"/accept?token={invitation.Token}";
            var body =
                $"You have been invited to join DevTracker.<br/><br/>" +
                $"Click the following link to accept your invitation:<br/>" +
                $"<a href=\"{acceptLink}\">{acceptLink}</a><br/><br/>" +
                $"This invitation expires on {invitation.ExpiresAt:u}.";

            await _emailSender.SendAsync(
                invitation.Email,
                "You've been invited to DevTracker",
                body,
                isBodyHtml: true);
        }
        catch (Exception ex)
        {
            Logger.LogWarning(ex, "Failed to send invitation email to {Email}", invitation.Email);
        }
    }

    private string GenerateToken()
    {
        return GuidGenerator.Create().ToString("N") + GuidGenerator.Create().ToString("N");
    }
}
