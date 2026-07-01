using System;
using DevTracker.Enums;
using Volo.Abp.Application.Dtos;

namespace DevTracker.Organization.Invitations;

public class InvitationDto : FullAuditedEntityDto<Guid>
{
    public string Email { get; set; } = string.Empty;

    public Guid? ProjectId { get; set; }

    public Guid? TeamId { get; set; }

    public string Token { get; set; } = string.Empty;

    public InvitationStatus Status { get; set; }

    public DateTime ExpiresAt { get; set; }

    public Guid? InvitedUserId { get; set; }
}
