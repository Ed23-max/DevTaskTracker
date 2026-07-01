using AutoMapper;
using DevTracker.Collaboration.Activities;
using DevTracker.Collaboration.Attachments;
using DevTracker.Collaboration.Checklists;
using DevTracker.Collaboration.Comments;
using DevTracker.Collaboration.Labels;
using DevTracker.Collaboration.Links;
using DevTracker.Collaboration.TimeLogs;
using DevTracker.Collaboration.Watchers;

namespace DevTracker.Collaboration;

public class CollaborationAutoMapperProfile : Profile
{
    public CollaborationAutoMapperProfile()
    {
        CreateMap<Comment, CommentDto>();
        CreateMap<CommentMention, CommentMentionDto>();

        CreateMap<Attachment, AttachmentDto>();

        CreateMap<Checklist, ChecklistDto>();
        CreateMap<ChecklistItem, ChecklistItemDto>();

        CreateMap<Label, LabelDto>();
        CreateMap<WorkItemLabel, WorkItemLabelDto>();

        CreateMap<WorkItemLink, WorkItemLinkDto>();

        CreateMap<TimeLog, TimeLogDto>();

        CreateMap<Watcher, WatcherDto>();

        CreateMap<ActivityLog, ActivityLogDto>();
    }
}
