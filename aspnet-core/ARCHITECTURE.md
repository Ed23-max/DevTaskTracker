# DevTracker — Build Contract (READ FIRST)

ABP 9.0.4, .NET 9, EF Core, SQL Server. Layered, **headless** (React talks to the API).
Solution root: `aspnet-core/DevTracker.sln`. Projects under `src/`:
`DevTracker.Domain.Shared` → `Domain` → `Application.Contracts` → `Application` →
`EntityFrameworkCore` → `HttpApi` → `HttpApi.Client` → `HttpApi.Host` → `DbMigrator`.

You are ONE bounded context. Everything you create lives in **your own folders/files**.
Follow this contract exactly so N contexts compile together with zero merge conflicts.

## Golden rules (do NOT break)
1. **Never edit these shared files** (they are integration-owned):
   - `EntityFrameworkCore/DevTrackerDbContext.cs` (entities are auto-registered by assembly scan)
   - `DevTrackerApplicationModule.cs`, `DevTrackerHttpApiHostModule.cs`, any `*Module.cs`
   - any `*.csproj`, `common.props`, `appsettings*.json`
   - `Localization/DevTracker/*.json`
   - the pre-existing `Permissions/DevTrackerPermissions.cs` / `DevTrackerPermissionDefinitionProvider.cs`
   If you think you need to, STOP and note it in your final report instead.
2. **Do NOT create or run EF migrations.** No `dotnet ef`, no `abp`. Integration owns migrations.
3. **Cross-aggregate references are by `Guid` id only** — never a navigation property to another
   aggregate root. (Navigation/owned types WITHIN your own aggregate are fine.)
4. Build only YOUR projects to check yourself; do not run the DbMigrator or the Host.
5. Production quality: no TODOs, no placeholders, no mock implementations, no stubs. Everything compiles.

## Shared kernel (already exists — use it, don't redefine)
- Base aggregate: `DevTracker.Common.DevTrackerAggregateRoot`
  (`FullAuditedAggregateRoot<Guid>` + `IMultiTenant`; gives `TenantId`, `Title`, `Description`, `OwnerId`).
  Inherit ALL your aggregate roots from it. Use `protected set` + methods to mutate invariants.
- Enums in `DevTracker.Enums` (`DevTracker.Domain.Shared/Enums/DevTrackerEnums.cs`):
  `WorkItemStatus` (Backlog,Todo,InProgress,Review,Testing,Done,Released), `ContainerStatus`,
  `WorkItemPriority`, `WorkItemSeverity`, `WorkItemType`, `WorkItemLinkType`. Reuse these; add
  context-specific enums only in YOUR own `Enums` file (`Enums/<Context>Enums.cs`).
- Constants: `DevTrackerFieldLengths.*` (Title/Name/Description/Comment/... lengths) and
  `DevTrackerEntityTypes.*` (polymorphic target keys). Use them for column sizing + validation.
- Table naming/EF: `DevTracker.EntityFrameworkCore.DevTrackerEntityConfigurationExtensions.ConfigureDevTracker("<Table>")`.

## Where each thing goes (create under YOUR context subfolder)
- **Entities** → `src/DevTracker.Domain/<Context>/*.cs`
  - Aggregate roots inherit `DevTrackerAggregateRoot`. Child entities inherit `Entity<Guid>` /
    `FullAuditedEntity<Guid>`. Raise domain events for meaningful state changes when useful
    (`AddLocalEvent`/`AddDistributedEvent` — ABP's event bus is our "domain events / MediatR").
- **EF config** → `src/DevTracker.EntityFrameworkCore/EntityFrameworkCore/<Context>/<Entity>Configuration.cs`
  - `public class XConfiguration : IEntityTypeConfiguration<X>`; in `Configure`, call
    `b.ConfigureDevTracker("Xs");` then set `HasMaxLength`, `IsRequired`, indexes, and FK indexes
    (`b.HasIndex(x => x.ProjectId)`). These are auto-applied — do not touch the DbContext.
- **Permission names** → `src/DevTracker.Application.Contracts/Permissions/<Context>Permissions.cs`
  - `public static class <Context>Permissions { public const string GroupName = "DevTracker.<Context>"; ... }`
    Provide the full action matrix where relevant: Default(view/read), Create, Update, Delete, Assign,
    Approve, Reject, Archive, Restore, Export, Import, ManagePermissions (+ workflow-move perms).
- **Permission provider** → `src/DevTracker.Application.Contracts/Permissions/<Context>PermissionDefinitionProvider.cs`
  - `public class <Context>PermissionDefinitionProvider : PermissionDefinitionProvider` — define a NEW
    group (your GroupName) and add your permissions with tree structure. Auto-discovered.
    Display names: `LocalizableString.Create<DevTrackerResource>("Permission:<key>")` (missing keys just
    render as the key — fine; do NOT edit json).
- **DTOs + service interface** → `src/DevTracker.Application.Contracts/<Context>/*.cs`
  - `...Dto`, `CreateUpdate...Dto`, `...GetListInput : PagedAndSortedResultRequestDto`, and
    `I<Name>AppService : IApplicationService`. Validate inputs with **DataAnnotations**
    (`[Required]`, `[StringLength(DevTrackerFieldLengths.TitleMax)]`, `[Range]`).
- **App service** → `src/DevTracker.Application/<Context>/*.cs`
  - Inherit `DevTracker.DevTrackerAppService`. Prefer `CrudAppService<...>` where it fits; otherwise
    inject `IRepository<TEntity, Guid>`. Guard every method with `[Authorize(<Context>Permissions.X)]`.
    Auto-API is on (ABP conventional controllers) — do NOT write controllers.
- **AutoMapper** → `src/DevTracker.Application/<Context>/<Context>AutoMapperProfile.cs`
  - `public class <Context>AutoMapperProfile : Profile` with `CreateMap<Entity, Dto>()` etc.
    Auto-registered — do NOT edit the root profile.
- **Data seeding (optional demo/config)** → `src/DevTracker.Domain/<Context>/<Context>DataSeedContributor.cs`
  - `: IDataSeedContributor, ITransientDependency`. Idempotent (check-then-insert). Do NOT seed
    role→permission grants (integration does that centrally).

## Verify yourself before returning
Run: `dotnet build src/DevTracker.Domain/DevTracker.Domain.csproj` and the
`Application.Contracts` + `Application` + `EntityFrameworkCore` projects for your context.
They must build with **0 errors**. Report: files created, entities, permissions, endpoints, and
anything you were tempted to change in a shared file.
