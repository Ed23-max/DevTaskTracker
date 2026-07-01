using AutoMapper;
using DevTracker.Engagement.Notifications;
using DevTracker.Engagement.SavedFilters;
using DevTracker.Engagement.Standups;

namespace DevTracker.Engagement;

/// <summary>AutoMapper mappings for the Engagement context entities and DTOs.</summary>
public class EngagementAutoMapperProfile : Profile
{
    public EngagementAutoMapperProfile()
    {
        CreateMap<Standup, StandupDto>();

        CreateMap<Notification, NotificationDto>();

        CreateMap<SavedFilter, SavedFilterDto>();
    }
}
