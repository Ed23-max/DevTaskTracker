using AutoMapper;
using DevTracker.Agile.Boards;
using DevTracker.Agile.Goals;
using DevTracker.Agile.Milestones;
using DevTracker.Agile.Releases;
using DevTracker.Agile.Roadmaps;
using DevTracker.Agile.Sprints;

namespace DevTracker.Agile;

public class AgileAutoMapperProfile : Profile
{
    public AgileAutoMapperProfile()
    {
        CreateMap<Sprint, SprintDto>();

        CreateMap<Board, BoardDto>();
        CreateMap<BoardColumn, BoardColumnDto>();

        CreateMap<Milestone, MilestoneDto>();

        CreateMap<Release, ReleaseDto>();

        CreateMap<Goal, GoalDto>();
        CreateMap<Objective, ObjectiveDto>();

        CreateMap<Roadmap, RoadmapDto>();
        CreateMap<RoadmapItem, RoadmapItemDto>();
    }
}
