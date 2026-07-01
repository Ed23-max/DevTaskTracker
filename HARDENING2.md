# DevTracker Phase 2 — Build Contract (READ FIRST)

You implement ONE Phase-2 feature from `next2.md` (product vision: `meeting.md`). Phase-1
rules in `web/HARDENING.md` STILL APPLY. Also read `error.md` (golden rules) and obey them.
Backend LIVE at https://localhost:44305; schemas in `web/swagger.json` (regenerate via curl if needed).
Solution: `aspnet-core/DevTracker.sln`. Frontend: `web/`.

## Golden rules that bite in Phase 2 (from error.md — do NOT repeat these)
- **ABP "view" permission name = the resource ROOT, NO `.Default` suffix.** e.g. the real name is `DevTracker.Hierarchy.WorkItems`, and its C# const is `WorkItems.Default`. In `hasPermission()` use exact backend names; after any change, FE `'DevTracker.*'` strings MUST be a subset of backend grantedPolicies.
- **Every new entity needs a `DbSet<T>` in `DevTrackerDbContext` for `IRepository<T>` to resolve.** You may NOT edit `DevTrackerDbContext.cs` (integration-owned). So: create your entity + its `IEntityTypeConfiguration`, inject `IRepository<T,Guid>`, and REPORT the exact entity FQN(s) so the integrator adds the DbSet. (Migrations work via assembly scan, but repositories don't.)
- **ABP maps AppService method HTTP verb by name PREFIX** (Get→GET, Create/Add→POST, Update→PUT, Delete→DELETE, everything else→POST). Name GET-list methods `GetListAsync`/`GetXAsync`. Do NOT use MVC `[HttpGet]` in the Application layer (no MVC ref there).
- **`BusinessException(code)` renders "internal error" unless `code` is a key in `Localization/DevTracker/en.json`.** Add an en.json entry for every new code.
- **New permissions:** define them in a `PermissionDefinitionProvider` (your own context's, or a NEW provider — do NOT rely on the integrator to define them), and REPORT them so the integrator grants them to roles in the seeder. Don't invent `.Edit`/`.Manage` where the pattern doesn't use it.
- **Data scoping is server-side via query filters, never a client param.**
- Don't run the full `dotnet build`/`npm build` if siblings are editing concurrently; the integrator builds. (A lone backend agent MAY build to self-verify.)
- No placeholders/mock/TODO. Everything wired end-to-end. Pickers, not raw GUIDs (`@/features/common` UserPicker/WorkItemPicker/Combobox).

## Phase-2 WorkItem facts (the kernel is DONE — build on it, don't change it)
- **WorkItemStatus** (byte): Assigned=0, Pending=1, InDevelopment=2, ReadyForTesting=3, InQa=4, QaCertified=5, PoReview=6, ReadyForProduction=7, Done=8. Bug bounce = InQa→InDevelopment. FE enum + `STATUS_LABELS`/`STATUS_COLUMNS`/`MOVE_POLICY_BY_STATUS` already updated in `features/workitems/constants.ts` + `features/agile/constants.ts` — import them.
- **WorkItemDto now includes:** developerComplete/developerCompletedAt/developerCompletedBy, qaVerified/qaVerifiedAt/qaVerifiedBy, poSignedOff/poSignedOffAt/poSignedOffBy, proposedEstimateMinutes/proposedBy/proposedAt, agreedEstimateMinutes/agreedBy/agreedAt, clientVisible, lastPushedAt (+ all prior fields).
- **New WorkItem endpoints (POST unless noted):** `/api/app/work-item/{id}/mark-developer-complete`, `/qa-verify`, `/qa-reject` (body `{feedback}`), `/po-sign-off`, `/propose-estimate` (body `{minutes}`), `/agree-estimate` (body `{minutes}`), `/set-client-visible?visible=`, and GET `/qa-feedback` (list of `{id,workItemId,authorId,text,resolved,creationTime}`).
- **New permissions (exact names):** `DevTracker.Hierarchy.WorkItems.{MoveToPending,MoveToInDevelopment,MoveToReadyForTesting,MoveToInQa,MoveToQaCertified,MoveToPoReview,MoveToReadyForProduction,MoveToDone,MarkDeveloperComplete,QaVerify,QaReject,PoSignOff,ProposeEstimate,AgreeEstimate,SetClientVisible}` and `DevTracker.Hierarchy.ViewAll` (cross-project bypass of membership scoping).
- **Roll-up truth:** a work item contributes 0% if not developer-complete, ~50% if developerComplete && !qaVerified, 100% if qaVerified. Everywhere progress shows, distinguish **% Developed** from **% Verified & Validated**.
- **Events:** `WorkItemStatusChangedEvent` is raised by the domain on status change (for the notifications handler).

## Ownership / wiring
Create only files in YOUR feature's folders. Do NOT edit these shared/integration-owned files —
report how to wire instead: `DevTrackerDbContext.cs`, any `*Module.cs`, `*.csproj`, `appsettings*`,
the role-permission seeder, `routes/index.tsx`, `navigation.ts`, `Topbar.tsx`, `AppLayout.tsx`,
`ProjectDetailPage.tsx`, `WorkItemDrawer.tsx` (unless it's explicitly your file).

## Report format
List: files created/edited; new entities (FQN) needing a DbSet; new permissions (exact names) to grant + to which roles; new endpoints; new routes/nav/tabs to wire; and how you verified. Note anything you were tempted to change in a shared file.
