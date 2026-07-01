using System.Threading.Tasks;
using DevTracker.Enums;
using Volo.Abp.Data;
using Volo.Abp.DependencyInjection;
using Volo.Abp.Domain.Repositories;
using Volo.Abp.Guids;

namespace DevTracker.Hierarchy;

/// <summary>
/// Seeds a single demonstration hierarchy (Workspace → Company → Project → Process →
/// Module → a few WorkItems) so the API has meaningful data on first run. Idempotent:
/// it does nothing if any workspace already exists. Never seeds users, roles or
/// permission grants.
/// </summary>
public class HierarchyDemoDataSeedContributor : IDataSeedContributor, ITransientDependency
{
    private readonly IRepository<Workspace, System.Guid> _workspaceRepository;
    private readonly IRepository<Company, System.Guid> _companyRepository;
    private readonly IRepository<Project, System.Guid> _projectRepository;
    private readonly IRepository<Process, System.Guid> _processRepository;
    private readonly IRepository<Module, System.Guid> _moduleRepository;
    private readonly IRepository<WorkItem, System.Guid> _workItemRepository;
    private readonly IGuidGenerator _guidGenerator;

    public HierarchyDemoDataSeedContributor(
        IRepository<Workspace, System.Guid> workspaceRepository,
        IRepository<Company, System.Guid> companyRepository,
        IRepository<Project, System.Guid> projectRepository,
        IRepository<Process, System.Guid> processRepository,
        IRepository<Module, System.Guid> moduleRepository,
        IRepository<WorkItem, System.Guid> workItemRepository,
        IGuidGenerator guidGenerator)
    {
        _workspaceRepository = workspaceRepository;
        _companyRepository = companyRepository;
        _projectRepository = projectRepository;
        _processRepository = processRepository;
        _moduleRepository = moduleRepository;
        _workItemRepository = workItemRepository;
        _guidGenerator = guidGenerator;
    }

    public async Task SeedAsync(DataSeedContext context)
    {
        if (await _workspaceRepository.GetCountAsync() > 0)
        {
            return;
        }

        var workspace = new Workspace(
            _guidGenerator.Create(),
            "Sample Workspace",
            "sample-workspace",
            ContainerStatus.Active,
            "#2563eb");
        await _workspaceRepository.InsertAsync(workspace, autoSave: true);

        var company = new Company(
            _guidGenerator.Create(),
            workspace.Id,
            "Acme Corporation",
            ContainerStatus.Active,
            "Software");
        await _companyRepository.InsertAsync(company, autoSave: true);

        var project = new Project(
            _guidGenerator.Create(),
            workspace.Id,
            company.Id,
            "DevTracker Platform",
            "DEV",
            ContainerStatus.Active,
            "#16a34a");
        await _projectRepository.InsertAsync(project, autoSave: true);

        var process = new Process(
            _guidGenerator.Create(),
            project.Id,
            "Delivery",
            0,
            ContainerStatus.Active);
        await _processRepository.InsertAsync(process, autoSave: true);

        var module = new Module(
            _guidGenerator.Create(),
            project.Id,
            process.Id,
            "Core",
            0,
            ContainerStatus.Active);
        await _moduleRepository.InsertAsync(module, autoSave: true);

        var epic = new WorkItem(
            _guidGenerator.Create(),
            project.Id,
            module.Id,
            "Establish project hierarchy",
            WorkItemType.Epic,
            WorkItemPriority.High);
        await _workItemRepository.InsertAsync(epic, autoSave: true);

        var feature = new WorkItem(
            _guidGenerator.Create(),
            project.Id,
            module.Id,
            "Work item board",
            WorkItemType.Feature,
            WorkItemPriority.Medium,
            WorkItemSeverity.None,
            epic.Id,
            1);
        await _workItemRepository.InsertAsync(feature, autoSave: true);

        var task = new WorkItem(
            _guidGenerator.Create(),
            project.Id,
            module.Id,
            "Implement drag-and-drop columns",
            WorkItemType.Task,
            WorkItemPriority.Medium,
            WorkItemSeverity.None,
            feature.Id,
            2);
        task.SetEstimate(480, 480, 0);
        await _workItemRepository.InsertAsync(task, autoSave: true);

        var bug = new WorkItem(
            _guidGenerator.Create(),
            project.Id,
            module.Id,
            "Card count off by one",
            WorkItemType.Bug,
            WorkItemPriority.High,
            WorkItemSeverity.Major,
            feature.Id,
            3);
        await _workItemRepository.InsertAsync(bug, autoSave: true);
    }
}
