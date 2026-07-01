using AutoMapper;

namespace DevTracker.Access;

/// <summary>AutoMapper mappings for the Access (RBAC) bounded context.</summary>
public class AccessAutoMapperProfile : Profile
{
    public AccessAutoMapperProfile()
    {
        CreateMap<ResourceMember, ResourceMemberDto>();
        CreateMap<PermissionAuditLog, PermissionAuditLogDto>();
    }
}
