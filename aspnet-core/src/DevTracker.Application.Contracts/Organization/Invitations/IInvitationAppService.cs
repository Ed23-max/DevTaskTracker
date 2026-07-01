using System;
using System.Threading.Tasks;
using Volo.Abp.Application.Dtos;
using Volo.Abp.Application.Services;

namespace DevTracker.Organization.Invitations;

public interface IInvitationAppService :
    IReadOnlyAppService<
        InvitationDto,
        Guid,
        PagedAndSortedResultRequestDto>
{
    Task<InvitationDto> CreateAsync(CreateInvitationDto input);

    /// <summary>Accepts a pending invitation identified by its token.</summary>
    Task<InvitationDto> AcceptAsync(string token);

    Task<InvitationDto> RevokeAsync(Guid id);
}
