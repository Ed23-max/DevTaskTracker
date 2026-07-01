using AutoMapper;

namespace DevTracker.Git;

/// <summary>AutoMapper configuration for the Git context.</summary>
public class GitAutoMapperProfile : Profile
{
    public GitAutoMapperProfile()
    {
        CreateMap<Commit, CommitDto>();
    }
}
