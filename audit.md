# DevTracker — Functional Audit

**Date:** 2026-07-01
**Method:** 7 parallel agents traced every UI interaction → API call → backend `AppService`, cross-referenced against ABP conventional routing, permissions, and DTOs. Findings below are verified against actual source (file:line cited), not speculation.

**Scope:** React + Vite frontend (`web/`) and ABP/.NET 9 backend (`aspnet-core/`).

---

## TL;DR — answers to the two things you asked about

1. **"Create a workspace and click on it" → nothing happens.** ✅ Confirmed bug. Workspace cards have no click handler and there is no `/workspaces/:id` route or detail page. You can create, rename, and delete a workspace, but you can never *open* one. There is no screen anywhere that shows a workspace's contents. (`WorkspacesPage.tsx:121`, `routes/index.tsx:46`)

2. **"Create a project and add modules/processes" → this DOES work, but you can't get there from a workspace, and you may not be able to create a project at all.** Two separate problems:
   - The module/process/work-item management UI exists and is fully wired — but only on the **project detail page** (`Projects → click a project → Processes / Modules / Work Items tabs`). It is not reachable from a workspace. (`ProjectDetailPage.tsx:114-264`)
   - **You cannot create a project in a fresh workspace at all.** The "New project" form *requires* you to select a Company (`ProjectModal.tsx:156`), and it even tells you "Create one before adding projects" — but **there is no company-creation UI anywhere in the app** (no page, route, nav item, or save hook), even though the backend has a full `CompanyAppService`. A brand-new workspace has zero companies, so the project form is a dead end unless companies were seeded directly in the database.

The overall pattern across the whole app: **the backend is far more complete than the frontend.** Roughly a dozen fully-built backend modules have no UI at all, several buttons are gated on permission names that don't exist (so they never appear or they 403 on click), and a few headline surfaces (Dashboard, Notifications) are decorative placeholders.

---

## Severity summary

| # | Severity | Area | Issue |
|---|----------|------|-------|
| C1 | 🔴 Critical | Hierarchy | Company creation is impossible in the UI, yet a Company is **required** to create any project → new workspaces can't hold projects |
| C2 | 🔴 Critical | Shell | Notifications bell is decorative with a permanently-lit fake "unread" dot; full backend unused |
| H1 | 🟠 High | Hierarchy | Workspace cards not clickable; no workspace detail route/page → can't view a workspace's contents |
| H2 | 🟠 High | Shell | `Settings` shipped as a first-class nav item but is a "Coming soon" placeholder |
| H3 | 🟠 High | Shell | User-menu "Profile" and "Settings" both dead-end at the Settings placeholder; no profile page exists |
| H4 | 🟠 High | Dashboard | Dashboard is 100% hardcoded placeholders; the built `DashboardAppService` is never called |
| H5 | 🟠 High | Standups | Team standup feed permanently empty — required `date` arg never sent |
| H6 | 🟠 High | Teams | Invitation **Revoke** button gated on a permission that doesn't exist → never renders |
| H7 | 🟠 High | Teams | Invitation **Accept** flow missing end-to-end (no page/route/call) |
| H8 | 🟠 High | Teams | Invitations never delivered — no email is sent and the token is never surfaced |
| H9 | 🟠 High | Teams | Team add/remove-member gated on `Teams.Update` but backend requires `Teams.ManageMembers` → 403 |
| H10 | 🟠 High | Engagement | Saved Filters: complete backend, zero frontend |
| M1 | 🟡 Medium | Hierarchy | No edit/delete UI for Processes or Modules (delete hooks + modal edit path are dead code) |
| M2 | 🟡 Medium | Hierarchy | Owner can never be assigned to a Workspace or Project (no owner field on either form) |
| M3 | 🟡 Medium | Reports | Work-item **status** labels mismatch backend enum → Testing shows as "Done", Done as "Accepted" |
| M4 | 🟡 Medium | Reports | Work-item **priority** labels mismatch backend enum → mislabeled priorities |
| M5 | 🟡 Medium | Reports/Dash | "Blocked" KPI actually counts Review+Testing items, not blocked ones |
| M6 | 🟡 Medium | Roadmap | Roadmaps are create-only — no edit or delete despite full backend support |
| M7 | 🟡 Medium | Agile | Milestones, Releases, and Goals: complete backends, no UI at all |
| M8 | 🟡 Medium | Work Items | Labels feature fully built on backend, zero UI |
| M9 | 🟡 Medium | Work Items | Watchers feature fully built on backend, zero UI |
| M10 | 🟡 Medium | Board | Configurable boards/columns/WIP limits ignored; columns hardcoded |
| M11 | 🟡 Medium | Work Items | No "create work item" button on the Work Items page (only on project detail) |
| M12 | 🟡 Medium | Teams | Member-skills add/remove gated on `MemberProfiles.Update` but backend requires `ManageSkills` → 403 |
| M13 | 🟡 Medium | Teams | Project Memberships: full CRUD backend, no tab/page/call |
| M14 | 🟡 Medium | Teams | Remove-member URL sends `userId` as path segment; ABP convention expects query string → likely 404 |
| M15 | 🟡 Medium | Teams | `AcceptAsync` inherits class-level auth → an invited external user would 403 even if an accept UI existed |
| L1 | 🟢 Low | Backlog/Board | No manual rank/reorder — `order` is never written (only enum priority + sprint assignment work) |
| L2 | 🟢 Low | Board | Drag gated on single `WorkItems.Move`; backend needs per-target policies → some drags optimistically apply then revert on 403 |
| L3 | 🟢 Low | Work Items | "Add link" and Teams forms require pasting raw GUIDs (no picker) → effectively unusable |
| L4 | 🟢 Low | Teams | Member workload is computed by backend but never displayed |
| L5 | 🟢 Low | Sprints | No delete control for sprints (backend supports it) |
| L6 | 🟢 Low | Roadmap | Roadmap items can't be linked to a work item (field dropped in the form) |
| L7 | 🟢 Low | Reports | No date/assignee filtering and no export (CSV/PDF) |
| L8 | 🟢 Low | Dashboard | "View all" button has no handler |
| L9 | 🟢 Low | Access | `RoleManagementAppService` and `PermissionAuditAppService` have no admin UI |

---

## What actually works (verified end-to-end)

So this reads as an honest audit, not just a defect list — these paths are genuinely wired and functional:

- **Auth:** login (ROPC), single-flight 401→refresh→retry, `ProtectedRoute` redirects, logout, `hasPermission` logic. (`api-client.ts:56-95`, `ProtectedRoute.tsx`)
- **Theme toggle** and **Command Palette** open/close (Cmd+K). (`ThemeProvider.tsx`, `AppLayout.tsx:21-34`)
- **Workspaces / Projects:** create, edit, delete, list, search, filter — all wired to real ABP CRUD endpoints.
- **Projects → project detail:** Processes and Modules **create + list**, Work Items full lifecycle. (`ProjectDetailPage.tsx`)
- **Work Items:** create (requires a module), board drag→`change-status` with optimistic rollback, backlog priority + sprint assignment, and the drawer's Comments, Checklists, Attachments (upload/download), Links, Time logs, and Activity all hit real matching endpoints.
- **Sprints:** create/edit/start/complete lifecycle with domain guards; **burndown and velocity charts fed by real data**.
- **Roadmap:** creation and timeline rendering with real items.
- **Reports:** KPIs and charts fed by real backend aggregation endpoints (labeling bugs aside — see M3/M4/M5).
- **Teams:** create team; Departments full CRUD; member-profile upsert; invitation create + list.
- **Endpoint wiring:** no 404-level mismatches — every frontend path resolves to a real backend route; bearer token attached to every request; Vite proxy config correct.

---

## Detailed findings

### 🔴 Critical

#### C1 — Companies are unreachable in the UI, yet Projects require one
- **Impact:** In a freshly created workspace you cannot create any project. The "New project" form's Company field is `required` (`ProjectModal.tsx:156`) and shows "This workspace has no companies yet. Create one before adding projects." (`ProjectModal.tsx:170-174`) — but there is no way to create a company.
- **Evidence:** `hooks.ts:69` has only `useCompanies` (list) — no `useSaveCompany`/`useDeleteCompany`; no Companies nav item (`navigation.ts`), no route (`routes/index.tsx`), no page, no modal. Backend `CompanyAppService.cs` is a full `CrudAppService` (`/app/company` POST/PUT/DELETE) and `CreateUpdateProjectDto.CompanyId` is `[Required]`.
- **Type:** Frontend (missing feature / wiring gap).
- **Fix direction:** Add a Companies management surface (nested under a workspace detail page — see H1 — is the natural home) with create/edit/delete wired to the existing `/app/company` endpoints, and a `useSaveCompany` hook.

#### C2 — Notification bell is decorative with a fake permanent unread indicator
- **Impact:** The bell in the topbar looks live (always shows a blue unread dot) but does nothing when clicked. The entire notifications backend is unused.
- **Evidence:** `Topbar.tsx:64-70` — the button has no `onClick`; the `bg-primary` dot at line 69 is hardcoded and always rendered. `NotificationAppService.cs` fully implements `GetMyListAsync`, `GetMyUnreadCountAsync`, `MarkReadAsync`, `MarkAllReadAsync`, `CreateAsync` — none are called from `web/src`.
- **Type:** Frontend (missing feature) + misleading indicator.

---

### 🟠 High

#### H1 — Workspace cards not clickable; no workspace detail route
- `WorkspacesPage.tsx:121-205` — the `<Card>` has no `onClick`/`<Link>`; only the kebab menu offers Edit/Delete. No `/workspaces/:id` route (`routes/index.tsx:46`). Combined with C1, there is no screen anywhere that shows a workspace's companies or projects. **This is the exact bug you reported.**
- **Fix direction:** Add a `/workspaces/:id` detail page (companies + projects tabs, mirroring `ProjectDetailPage`) and wrap the card title in a `<Link>` like `ProjectsPage.tsx:162` already does.

#### H2 — Settings is a placeholder shipped as a real nav item
- `routes/index.tsx:57-63` maps `/settings` to `ModulePlaceholderPage` ("Coming soon"). It appears in the sidebar (`navigation.ts:37`) and command palette as if functional.

#### H3 — User-menu "Profile" and "Settings" both dead-end
- `Topbar.tsx:109-124` — both dropdown items `navigate('/settings')`, which is the placeholder above. There is no profile page at all.

#### H4 — Dashboard is entirely placeholder
- `DashboardPage.tsx:28-57` — all four KPIs hardcoded `'—' / 'Awaiting data'`; "Recent activity" and "My work" are static empty states; no API calls. The implemented `DashboardAppService.GetProjectDashboardAsync` is never called.

#### H5 — Team standup feed permanently empty
- `StandupsView.tsx:58` calls `GET /app/standup/team/${projectId}` with no `date`. Backend `GetTeamAsync(Guid projectId, DateTime date)` (`StandupAppService.cs:73`) filters `x.Date == date.Date`; the omitted param binds to `0001-01-01`, matching nothing. Also, the UI groups the feed across *multiple* days, but the endpoint only returns one date — a deeper design mismatch. Submitting a standup works; the team feed is dead.

#### H6 — Invitation Revoke button never renders
- `InvitationsTab.tsx:44` — `canRevoke = hasPermission('DevTracker.Organization.Invitations.Delete')`, but the registered permission is `Invitations.Revoke` (`OrganizationPermissions.cs`). `hasPermission` returns false for the unknown name → button never shows → backend `RevokeAsync` is unreachable.

#### H7 — Invitation Accept flow missing
- No accept route/page/button/`/accept` call anywhere in `web/src`. Backend `AcceptAsync(string token)` (`InvitationAppService.cs:53`) exists but can never be invoked. Invitees can never accept.

#### H8 — Invitations never delivered
- `InvitationAppService.CreateAsync` (`:34-51`) stores a token but there is no `IEmailSender` call anywhere in `Organization/*`. The UI "Send invite" implies an email; none is sent, and the returned `token` is never displayed, so even a manual accept link is impossible. With H7 the whole invitation lifecycle dead-ends at "Pending".

#### H9 — Team member add/remove permission mismatch (403)
- `TeamsTab.tsx:41` gates on `Teams.Update`; backend `AddMemberAsync`/`RemoveMemberAsync` (`TeamAppService.cs:52,61`) require `Teams.ManageMembers`. Users with `Update`-only see the buttons and get 403; users with `ManageMembers`-only never see them. (Consistent with the `Volo.Authorization:010001` warnings in the host logs.)

#### H10 — Saved Filters: full backend, zero frontend
- `SavedFilterAppService.cs` is complete CRUD; grep of `web/src` for `saved.?filter` returns nothing. No save/apply-filter UI on Work Items, Board, Backlog, or Reports.

---

### 🟡 Medium

- **M1 — No edit/delete for Processes/Modules.** `ProjectDetailPage.tsx:170-230` renders cards with no action menu. `useDeleteProcess`/`useDeleteModule` (`hooks.ts:171,207`) are never imported; `ProcessModuleModal`'s edit branch (`:28-37`) is never opened with an item. Backend supports update/delete fully.
- **M2 — Owner never assignable.** Neither `WorkspaceModal.tsx:70-84` nor `ProjectModal.tsx:71-87` has an owner field; `ownerId` is omitted from create/update DTOs, so it's always null and the owner avatar on the workspace card never renders. `useUsers`/`useUserMap` are effectively unused.
- **M3 — Reports status-label enum drift.** `engagement/types.ts:89-97` maps `4=Done, 5=Accepted`; backend `WorkItemStatus` is `4=Testing, 5=Done` (`DevTrackerEnums.cs`). Donut chart and overdue table mislabel items; "Accepted" doesn't exist in the backend.
- **M4 — Reports priority-label enum drift.** `types.ts:99-106` maps `0=None, 4=Critical, 5=Blocker`; backend `WorkItemPriority` is `0=Lowest, 4=Highest, 5=Critical`. Overdue table's Priority column mislabeled.
- **M5 — "Blocked" KPI is misleading.** `ReportAppService.cs:100-112` and `DashboardAppService.cs:70-71` count `Status == Review || Testing` as "blocked"; there is no real blocked flag. The UI labels it "Blocked / Flagged as blocked".
- **M6 — Roadmap is create-only.** `RoadmapView.tsx:283-298` always POSTs; no edit/delete controls. Backend `RoadmapAppService` supports Update+Delete with replace-on-update semantics. Once created, roadmaps are immutable from the UI.
- **M7 — Milestones/Releases/Goals orphaned.** `MilestoneAppService`, `ReleaseAppService`, `GoalAppService` (+ contracts, DTOs, AutoMapper maps) are complete; no `/app/milestone|release|goal` call exists in `web/src`. Roadmap copy even advertises "milestones" (`RoadmapView.tsx:100`) that were never built.
- **M8 — Labels: full backend, zero UI.** `LabelAppService.cs` (CRUD + assign/remove/get-for-work-item); no drawer tab, hook, or `/app/label` call.
- **M9 — Watchers: full backend, zero UI.** `WatcherAppService.cs`; no watch button/tab/hook.
- **M10 — Board config ignored.** `KanbanBoard.tsx` renders a hardcoded `STATUS_COLUMNS` (`constants.ts:20`). `BoardAppService` (configurable columns, `MappedStatus`, `WipLimit`) is never consumed; WIP limits never enforced/shown.
- **M11 — No create-work-item on Work Items page.** `WorkItemsPage.tsx` has search/filter/table/drawer but no create button and never imports `WorkItemCreateModal` (only mounted in `ProjectDetailPage.tsx:266`).
- **M12 — Member-skills permission mismatch (403).** `MemberProfilesTab.tsx:42` gates on `MemberProfiles.Update`; backend `AddSkillAsync`/`RemoveSkillAsync` require `MemberProfiles.ManageSkills`.
- **M13 — Project Memberships: full backend, no UI.** `ProjectMembershipAppService` (CRUD + duplicate guard); `TeamsView.tsx:9-22` has only 4 tabs and no memberships surface.
- **M14 — Remove-member URL shape likely 404.** `TeamsTab.tsx:105` calls `DELETE /app/team/{teamId}/member/{userId}` with `userId` in the path; ABP conventional routing maps the secondary primitive to the query string (`.../member?userId=`). Verify via Swagger; add-member (POST with body) is fine. Same check applies to add-skill/remove-skill.
- **M15 — AcceptAsync blocked by class-level auth.** `InvitationAppService.cs:13,53` — `AcceptAsync` inherits `[Authorize(Invitations.Default)]`; a newly invited external user wouldn't hold it and would 403. Accept should be anonymous/token-authorized.

---

### 🟢 Low

- **L1 — No manual rank/reorder.** `BacklogView.tsx` mutates only `priority` and `sprintId`; `KanbanBoard.handleDragEnd` (`:191`) sends only status. `order` is never written, so true ranking/reordering doesn't persist.
- **L2 — Board move gating coarser than backend.** `KanbanBoard.tsx:104` gates all drags on `WorkItems.Move`; backend `ResolveMovePolicy` (`WorkItemAppService.cs:74-85`) requires per-target policies. A user lacking a target policy sees the card apply then revert with an error toast.
- **L3 — Raw-GUID inputs.** Work-item "add link" (`WorkItemCollab.tsx:383`), team member add (`TeamsTab.tsx:330`), profile upsert (`MemberProfilesTab.tsx:233`), and invitations (`InvitationsTab.tsx:187,193`) all require pasting GUIDs by hand — no pickers/directory lookups. Functional only if you already know the GUID.
- **L4 — Member workload never shown.** `MemberProfileAppService.GetWorkloadAsync` (`:85`) computes capacity/availability; the UI never calls it.
- **L5 — No sprint delete control** (backend supports it).
- **L6 — Roadmap items can't link a work item.** `RoadmapView.tsx:289-296` drops `workItemId` though the DTO/domain support it.
- **L7 — Reports has no filtering or export** despite framing itself as "delivery analytics."
- **L8 — Dashboard "View all" button** (`DashboardPage.tsx:103-105`) has no `onClick`.
- **L9 — No admin UI** for `RoleManagementAppService` or `PermissionAuditAppService`.

---

## Notes (not defects)

- `env.apiUrl` (`lib/env.ts:3`) is dead config — all traffic goes through the relative `/api` Vite proxy; only `VITE_API_URL` (read in `vite.config.ts`) matters.
- `tokenStorage.expiresAt` is stored but never read for proactive refresh; refresh is purely reactive on 401 (works, but the stored expiry is unused).
- Base URL, bearer-token attachment, and proxy config are all correct.

---

## Recommended priority order

1. **C1 + H1** together — build a workspace detail page that also hosts company management. This unblocks the core create-a-project flow *and* fixes the reported "click does nothing" bug in one coherent change.
2. **H9, H6, M12** — fix the permission-string mismatches (`Teams.ManageMembers`, `Invitations.Revoke`, `MemberProfiles.ManageSkills`). Cheap, and they're causing live 403s / invisible buttons.
3. **H5 + M3/M4/M5** — send `date` on the standup team call; fix the Reports enum label maps. Small, high-visibility correctness fixes.
4. **C2, H2/H3, H4** — either wire up Notifications/Dashboard/Settings/Profile or hide the placeholder affordances so the UI stops implying features that don't exist.
5. **M1, M6, M11** — add the missing edit/delete and create affordances for already-wired features (processes/modules, roadmaps, work items).
6. Decide per-feature whether the orphaned backends (**H10, M7, M8, M9, M10, M13**) get a UI or get removed to reduce misleading surface area.
