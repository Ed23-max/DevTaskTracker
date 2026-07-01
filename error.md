# DevTracker — Error & Lessons Log

Living record of every error hit (or caused) while building DevTracker, with root cause,
fix, and a **RULE** to avoid repeating it. **Read this before starting a task; append to it
after every task.** Newest sections may be added at the bottom; keep entries concise.

## ⭐ Golden rules (quick reference)
- **ABP permission "view" name = the resource ROOT, no `.Default` suffix.** `WorkItems.Default` (C# const) has VALUE `DevTracker.Hierarchy.WorkItems`. Never write `...WorkItems.Default` in `hasPermission()` — it silently returns false. Verify FE permission strings ⊆ backend `grantedPolicies` after any perm change.
- **ABP generic repos (`IRepository<T>`) require a `DbSet<T>` on the DbContext** — even with `AddDefaultRepositories(includeAllEntities: true)`. Assembly-scanned entity configs make migrations work but do NOT register repositories. Missing DbSet → Autofac 500 on first use.
- **ABP maps AppService method HTTP verbs by name PREFIX**: Get→GET, Create/Add→POST, Update→PUT, Delete→DELETE. Anything else (e.g. `SearchAsync`) → **POST**. Use `GetListAsync` for a GET list; don't use MVC `[HttpGet]` in the Application layer (it has no MVC reference).
- **ABP's built-in `/identity/users/lookup/search` requires a policy nobody is granted** (403 for everyone). For app-wide people pickers, expose a custom `[Authorize]`-only `/app/user-directory` instead.
- **`BusinessException(code)` returns HTTP 403 and shows "An internal error occurred" unless the `code` is a key in `Localization/DevTracker/en.json`.** Every new error code MUST get an en.json entry.
- **Pin ABP CLI template version to the CLI version** (`abp new ... -v 9.0.4`) or the template/CLI mismatch produces a broken, untrimmed solution.
- **On this Mac, SQL Server is Docker + SQL auth; `appsettings.json` ships Windows Auth for the Windows target.** Local runs override via `ConnectionStrings__Default` env var (run.sh does this). Never rely on `appsettings.json` connstriing locally.
- **Every list/read query on a page reachable by multiple roles must be permission-gated** (`enabled: hasPermission(...)`) so lower-privilege roles don't hit 403 error states. Gate the nav item too.
- Don't use `dotnet build`/migrator while the Host is running (it locks the DLLs). Stop the Host first.

---

## 1. Environment / tooling
- **.NET SDK / ABP CLI not installed.** Fix: `dotnet-install.sh --channel 9.0 --install-dir ~/.dotnet`; ABP CLI as a global tool. RULE: not on default PATH — always `export DOTNET_ROOT=$HOME/.dotnet; export PATH=$HOME/.dotnet:$HOME/.dotnet/tools:$PATH` (or `source env.sh`).
- **ABP CLI install failed: "DotnetToolSettings.xml was not found in the package."** Root cause: corrupted NuGet http-cache. Fix: `dotnet nuget locals http-cache --clear` then install a pinned version (`--version 9.0.4`). RULE: on weird tool-install failures, clear the http-cache first.
- **`abp new -t app --ui none` generated the full template** (all Blazor/MVC/Mongo variants, duplicate projects). Root cause: CLI 9.0.4 pulled template 10.5.0; version mismatch skipped trimming. Fix: `abp new ... -v 9.0.4` (pin template to CLI version) + clear `~/.abp` template cache. RULE: always pin `-v` to the CLI version.
- **`-o aspnet-core` produced doubled `aspnet-core/aspnet-core/`.** Fix: flatten with `mv`. RULE: the template already creates its own folder; check nesting after `abp new`.
- **Docker daemon not reachable** (`docker run` "succeeded" client-side but never started the container). Fix: `open -a Docker` and poll `docker info` until up. RULE: verify `docker info` before relying on containers; a 0 exit from the client ≠ container running.

## 2. Shell / scripting (zsh)
- **`UID=$(...)` failed: "operation not permitted".** `UID` is a read-only var in zsh. RULE: never assign to `UID`/`GID`/`PATH`-like specials; use `MYID` etc.
- **`grep --include=*.ts` → "no matches found" abort.** zsh globs unmatched patterns. Fix: use `find ... -name "*.ts" -exec` or quote globs. RULE: prefer `find` for multi-extension file sets in zsh.
- **`curl .../work-item?MaxResultCount=5` → "no matches found".** zsh expands `?`. RULE: always quote URLs with query strings.
- **Background/`pkill` commands returned exit 144.** SIGTERM artifact from killed children; harmless. RULE: don't treat 144 from a cleanup step as a real failure; re-check state.

## 3. ABP / backend (C#)
- **`IdentityResult.CheckErrors()` not found.** The extension lives in namespace `Microsoft.AspNetCore.Identity`, not `Volo.Abp.Identity`. Fix: add `using Microsoft.AspNetCore.Identity;`. (Hit twice — role seeder + RoleManagementAppService.)
- **Stray `using Microsoft.EntityFrameworkCore;` in the Application layer.** Application doesn't reference EF Core (clean architecture) → CS0234. Fix: remove it (it was unused; `WithDetailsAsync`/`AsyncExecuter` need no EF using). RULE: Application layer must not import `Microsoft.EntityFrameworkCore`; use `IRepository`/`AsyncExecuter`.
- **`[HttpGet]` in an AppService → CS0246 (no `Microsoft.AspNetCore.Mvc`).** The Application layer has no MVC reference. Fix: rename `SearchAsync`→`GetListAsync` so ABP maps it to GET by convention. RULE: control verbs by method-name prefix, not MVC attributes, in the Application layer.
- **`SearchAsync` auto-mapped to POST → FE GET got 404.** See Golden Rules. Fix: `GetListAsync`.
- **`OpenIddictServerBuilder` not found.** Needs `using OpenIddict.Server;`. Fix added the using when calling `AllowPasswordFlow()`.

## 4. EF Core / database
- **Migrations worked but `IRepository<Workspace>` wouldn't resolve (Autofac 500 / DbMigrator crash).** Root cause: assembly-scanned `IEntityTypeConfiguration` registers entities in the MODEL (so migrations see them) but ABP registers generic repositories from **DbSet properties**. `includeAllEntities: true` was already set and still not enough. Fix: declare a `DbSet<T>` for every aggregate root in `DevTrackerDbContext`. (See Golden Rules.)
- **Label/attachment endpoints 500'd** (`LabelAppServiceProxy` DI failure). Same root cause for **child/link** entities: `WorkItemLabel` and `AttachmentContent` had injected repos but no DbSet. Fix: add their DbSets too. RULE: any entity a service injects `IRepository<>` for needs a DbSet — aggregate roots AND child/link entities.
- **`dotnet ef migrations add -s DevTracker.DbMigrator` failed** ("doesn't reference Microsoft.EntityFrameworkCore.Design"). Fix: run from the EF project dir without `-s` (it has a design-time `DbContextFactory`): `cd src/DevTracker.EntityFrameworkCore && dotnet ef migrations add X -c DevTrackerDbContext`.
- **500 instead of 404 on GET-by-missing-id** (comment/checklist). Root cause: `AsyncExecuter.FirstAsync(...)` throws on empty. Fix: `FirstOrDefaultAsync` + `throw new EntityNotFoundException(typeof(X), id)`. RULE: never `FirstAsync`/`SingleAsync` in a get-by-id path.

## 5. Auth / OpenIddict / config
- **Password (ROPC) flow rejected.** ABP doesn't enable it by default. Fix: `PreConfigure<OpenIddictServerBuilder>(b => b.AllowPasswordFlow())` + seed a public `DevTracker_App` client with password+refresh grants.
- **`/account/my-profile` has no `id` field** — the current user id comes from `/api/abp/application-configuration` → `currentUser.id`, not my-profile. RULE: read the current user id from application-configuration.
- **Windows-Auth `appsettings.json` broke local Docker-SQL login (TdsLogin 403).** Windows Auth can't authenticate against Docker SQL on macOS. Fix: `run.sh` exports `ConnectionStrings__Default` (SQL auth) which overrides appsettings. RULE: keep appsettings for the deploy target; override locally via env var.

## 6. Frontend / React
- **Guessed permission strings** (`.Edit`, `Sprints.Manage`, `Roadmaps.Create`, `WorkItems.Edit`) didn't exist → buttons hidden for everyone. Fix: use exact backend names (`.Update`, `Roadmaps.Manage`, …). Then the `.Default`-suffix mistake (§Golden Rules) — same class, self-inflicted. RULE: after ANY `hasPermission()` edit, diff FE `'DevTracker.*'` strings against backend `grantedPolicies`; the set difference MUST be empty.
- **UserPicker empty for everyone (403).** Called ABP `/identity/users/lookup/search` (ungranted policy). Fix: custom `[Authorize]`-only `GET /app/user-directory`. RULE: don't build app-wide pickers on ABP identity-management/lookup endpoints; expose a purpose-built authenticated read endpoint.
- **Ungated nav → 403 error pages for normal roles.** Nav items rendered for all users but their data 403'd. Fix: add `permission:` to nav items (Sidebar filters) + gate the page's read queries with `enabled`. RULE: gate both the nav item and the query.

## 7. Multi-agent orchestration
- **Shared-file collisions risk** when N agents edit one solution. Fix pattern: a shared kernel + a written contract (`ARCHITECTURE.md`/`HARDENING.md`) that pins base classes, exact permission/enum names, own-file registration (assembly-scanned EF configs, per-context PermissionDefinitionProviders + AutoMapper Profiles), and forbids editing shared shell files (DbContext, *Module, routes, nav, Topbar). Integrator owns shared wiring. Result: 230 files from 6 agents needed only 3 one-line fixes.
- **Agents can't run a full build concurrently** (they'd compile each other's WIP). Rule: FE/parallel agents write code but don't `npm build`/`dotnet build` the whole solution; the integrator builds once and fixes.
- **The `Write` tool once appended a stray `</content>` line** to generated files (one agent caught + stripped it). RULE: after a codegen wave, `grep -rl "</content>"` the tree before building.
- **Context enums must live in `Domain.Shared`, not `Domain`** — `Application.Contracts` references only `Domain.Shared`. Agents that put enums in `Domain/<Context>` couldn't compile DTOs. RULE: shared enums → `Domain.Shared/Enums`.

---

## 8. Phase 2 (delivery pipeline) lessons
- **Changing enum VALUES (not just adding) needs a data-preserving migration.** Rewriting `WorkItemStatus` remapped existing int values to new meanings. EF's generated migration does NOT remap data — hand-add a `migrationBuilder.Sql("UPDATE ... SET Status = CASE Status WHEN 0 THEN 1 ... END")`. Use a SINGLE `CASE` (atomic) so swaps like 0→1 and 1→0 don't double-map. RULE: after `ef migrations add` for an enum-value change, edit `Up()` to remap the column.
- **Duplicate FE type definitions drift.** `WorkItemDto` exists in BOTH `features/workitems/types.ts` and `features/agile/types.ts` (+ status enums/labels). Adding backend fields (two-sided completion) broke the agile board card with a structural-type mismatch until the agile copy got the fields too. RULE: when adding entity fields, grep ALL duplicate FE interfaces/enums and update every copy.
- **Two agents editing the same existing service is OK only if region-isolated.** P5 (scope injection + `CreateFilteredQueryAsync`) and P6 (assignment notification in `AssignAsync`) both edited `WorkItemAppService.cs` and merged cleanly because they touched different regions; P6 used `LazyServiceProvider` to avoid changing the constructor. RULE: when a feature must touch a shared existing service, keep the edit minimal + region-isolated + avoid constructor changes (use `LazyServiceProvider`); the integrator verifies the merge compiles.
- **Custom action route shapes: verify path-vs-query in swagger before testing.** The rollup endpoint is `/report/project-progress-rollup/{projectId}` (path param); testing with `?projectId=` gave a spurious 404. RULE: read the generated route from swagger, don't assume query params.
- **New permission groups need explicit grants for non-admin roles.** `viewRoots` (2-dot names) auto-covers `DevTracker.Git.Commits`/`...ReferenceLinks` for Executive, but 1-dot roots like `DevTracker.Walkthroughs`/`DevTracker.Templates` are NOT 2-dot, so they must be granted explicitly. Admin gets everything via `All("DevTracker")`. RULE: check whether a new permission root is 2-dot (auto-viewRoot) or 1-dot (needs explicit grant).
- Reassuring: agents this round CORRECTLY applied the `.Default`-suffix rule and the GetListAsync verb rule from this file — the log is working.

## 9. UI-consistency + ops lessons
- **Resolve user ids to names via `/app/user-directory`, everywhere.** `useMemberLookup` originally read `/app/member-profile` and fell back to `${id.slice(0,8)}…` — which is the `aa7a1f11…` "bunch of numbers" users see (admin has no member profile). Fixed it to read the user-directory (all users). RULE: never render a raw user id or `.slice(0,8)`; use `useUserMap`+`userDisplayName` or `useMemberLookup().nameFor(id)` (both now hit the directory). Grep new UI for `.slice(0, 8)` and `{...Id}` in JSX.
- **Make entity rows openable.** Lists that show a work item (dashboard activity, reports overdue table, git commits, board cards, backlog, My Work, Management slipping) must deep-link `/work-items?workItemId={id}` — and the Work Items page must read that param to open the drawer (it didn't originally). RULE: when adding a list of items, wire row → deep-link AND ensure the target page opens from the query param.
- **"Backend capability exists but no UI" is a recurring gap class.** ABP ships `POST /identity/users` but the admin Users tab only listed/edited — no create. Same pattern as Phase-1 orphaned backends. RULE: for each admin/list surface, check the backend supports create/edit/delete and wire all of them.
- **Don't fight a running host on the same port.** Restarting my own host on :44305 threw `AddressInUseException` and disrupted the user's live `run.sh` instance; killing it mid-session broke their app. RULE: before starting a host, check if one is already listening (`lsof -tiTCP:44305`); reuse it, or only restart when necessary.
- **The Bash tool's 2-min timeout kills foreground-started servers.** A `nohup dotnet run &` inside a polling foreground call dies when the call times out (exit 143). RULE: start long-running servers with `run_in_background: true`, then poll readiness in a separate short call.
- **Docker Desktop can stop mid-session** → SQL unreachable → host 500s with `ClientConnectionId:00000000-…`. RULE: on a host 500 with that marker, check `docker info` + the SQL container before assuming a code bug.

_Last updated: after the app-wide UI sweep (add-user admin, GUID→name resolution, clickable/deep-linked rows) + ops lessons._
