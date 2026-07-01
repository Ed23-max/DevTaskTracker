using AutoMapper;

namespace DevTracker.Engagement.Walkthroughs;

/// <summary>
/// AutoMapper mappings for the Walkthroughs feature. Kept in its own profile (assembly-scanned
/// via <c>AddMaps</c>) so the feature is self-contained and doesn't require editing the shared
/// Engagement profile.
/// </summary>
public class WalkthroughAutoMapperProfile : Profile
{
    public WalkthroughAutoMapperProfile()
    {
        CreateMap<Walkthrough, WalkthroughDto>();
        CreateMap<WalkthroughNote, WalkthroughNoteDto>();
    }
}
