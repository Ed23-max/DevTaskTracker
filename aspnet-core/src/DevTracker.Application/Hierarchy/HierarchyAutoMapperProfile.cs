using AutoMapper;

namespace DevTracker.Hierarchy;

/// <summary>
/// AutoMapper configuration for the Hierarchy context. Maps every aggregate to its
/// read DTO and every create/update DTO back to the aggregate. Constructor-based
/// aggregates are mapped through their public setters/constructors; ctor validation
/// is disabled because the aggregates expose protected parameterless constructors
/// used by EF Core and the ORM materialiser.
/// </summary>
public class HierarchyAutoMapperProfile : Profile
{
    public HierarchyAutoMapperProfile()
    {
        CreateMap<Workspace, WorkspaceDto>();
        CreateMap<CreateUpdateWorkspaceDto, Workspace>(MemberList.Source)
            .DisableCtorValidation();

        CreateMap<Company, CompanyDto>();
        CreateMap<CreateUpdateCompanyDto, Company>(MemberList.Source)
            .DisableCtorValidation();

        CreateMap<Project, ProjectDto>();
        CreateMap<CreateUpdateProjectDto, Project>(MemberList.Source)
            .ForMember(x => x.Key, opt => opt.MapFrom(src => src.Key.Trim().ToUpperInvariant()))
            .DisableCtorValidation();

        CreateMap<Process, ProcessDto>();
        CreateMap<CreateUpdateProcessDto, Process>(MemberList.Source)
            .DisableCtorValidation();

        CreateMap<Module, ModuleDto>();
        CreateMap<CreateUpdateModuleDto, Module>(MemberList.Source)
            .DisableCtorValidation();

        CreateMap<WorkItem, WorkItemDto>();
        CreateMap<CreateUpdateWorkItemDto, WorkItem>(MemberList.Source)
            .DisableCtorValidation();
    }
}
