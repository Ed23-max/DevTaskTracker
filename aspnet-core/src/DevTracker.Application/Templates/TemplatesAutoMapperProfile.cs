using AutoMapper;

namespace DevTracker.Templates;

/// <summary>
/// AutoMapper configuration for the Templates context. Maps the aggregate and its child nodes
/// to their read DTOs and the create/update DTO back to the aggregate (protected setters are
/// written by AutoMapper; ctor validation disabled for the EF-materialiser constructor).
/// </summary>
public class TemplatesAutoMapperProfile : Profile
{
    public TemplatesAutoMapperProfile()
    {
        CreateMap<ProcessTemplate, ProcessTemplateDto>()
            .ForMember(x => x.ItemCount, opt => opt.Ignore())
            .ForMember(x => x.Items, opt => opt.Ignore());

        CreateMap<ProcessTemplateItem, ProcessTemplateItemDto>();

        CreateMap<CreateUpdateProcessTemplateDto, ProcessTemplate>(MemberList.Source)
            .DisableCtorValidation();
    }
}
