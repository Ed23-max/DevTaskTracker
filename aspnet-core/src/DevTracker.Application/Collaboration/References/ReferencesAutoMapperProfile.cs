using AutoMapper;
using DevTracker.Collaboration.References;

namespace DevTracker.Collaboration;

/// <summary>
/// AutoMapper profile for the reference-links feature. A dedicated profile
/// (auto-discovered by ABP) keeps this additive to the shared
/// <c>CollaborationAutoMapperProfile</c>.
/// </summary>
public class ReferencesAutoMapperProfile : Profile
{
    public ReferencesAutoMapperProfile()
    {
        CreateMap<ReferenceLink, ReferenceLinkDto>();
    }
}
