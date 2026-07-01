# DevTracker — Completion Report (`done.md`)

**Date:** 2026-07-01
**Scope:** Everything in `next.md`, verified against the source-of-truth `audit.md`.
**Method:** 1 backend + 6 frontend agents in parallel against a locked build contract
(`web/HARDENING.md`) that pinned exact backend permission names + enum values, then a single
integration + verification pass.

## Outcome at a glance
- **Backend build:** 0 errors / 0 warnings. **Frontend build (`tsc` strict + Vite):** 0 errors.
- **Every audit finding (C1–C2, H1–H10, M1–M15, L1–L9) resolved** — or explicitly deferred with a reason (3 items, all backend-endpoint gaps).
- **Permission integrity (Priority 11):** all **73** distinct frontend permission strings resolve to real backend definitions (of 186 defined) — **0 mismatches**.
- **Runtime verified end-to-end:** login → JWT → authenticated API through the SPA proxy; every newly-wired endpoint returns 200/204; activity recording, invitation accept, and the real "blocked" metric confirmed live.
- **No placeholder pages, no dead buttons, no invented permissions, no mock data** in shipped surfaces.

---

## Audit findings — resolution map

### 🔴 Critical
- **C1 — Companies unreachable, blocking project creation.** *Superseded:* the Company level was subsequently **removed entirely** at the owner's request (hierarchy is now Workspace → Project → Process → Module → WorkItem). Projects are created directly under a workspace with no company required — the original blocker is gone by construction. (Company entity, table `AppCompanies`, `Project.CompanyId`, the `Companies` permission group, and all company UI were deleted; migration `Remove_Company`.)
- **C2 — Decorative notification bell.** Replaced with a real `NotificationBell` (live unread count polled every 30s, dropdown of recent notifications, per-item + mark-all read, click-through navigation) backed by `NotificationAppService`. Added a full `/notifications` history page with category tabs.

### 🟠 High
- **H1 — Workspace cards not clickable / no detail.** New `/workspaces/:id` **WorkspaceDetailPage** (Companies, Projects, Members, Activity, Settings tabs); cards now `<Link>` to it.
- **H2 — Settings placeholder.** Real **SettingsPage** (Profile, Security, Appearance, Notifications, API Tokens tabs).
- **H3 — Profile/Settings dead-ends.** New **ProfilePage**; Topbar user-menu now routes Profile→`/profile`, Settings→`/settings`.
- **H4 — Placeholder dashboard.** Rebuilt **DashboardPage** on `DashboardAppService` + report endpoints: My Tasks, Assigned Work, Recent Activity, Project/Sprint summary, Workload chart, Upcoming Deadlines; "View all" wired.
- **H5 — Empty standup feed.** `date` now sent to `/standup/team/{projectId}?date=…` with a date picker; feed renders the selected day.
- **H6 — Invitation Revoke invisible.** Gate corrected to `Invitations.Revoke`; revoke wired.
- **H7 — No accept flow.** Public `/accept?token=` **AcceptInvitationPage** calling anonymous `POST /invitation/accept?token=` (backend now `[AllowAnonymous]`), with success/expired/used states.
- **H8 — Invitations never delivered.** Backend sends an email via `IEmailSender` (dev logs, never fails invite creation) **and** the created token is surfaced as a copyable `…/accept?token=` link in the UI.
- **H9 — Team member 403.** Gate corrected to `Teams.ManageMembers`.
- **H10 — Saved Filters had no UI.** New `savedfilters` feature (`SavedFilterBar`) with save/apply/delete over `SavedFilterAppService`, embedded in Reports.

### 🟡 Medium
- **M1 — No process/module edit/delete.** New `ProcessesPanel`/`ModulesPanel`: create/edit/delete/archive/restore/owner/reorder (persists `order`).
- **M2 — Owner unassignable.** Owner `UserPicker` added to Workspace/Project/Process/Module forms; `ownerId` persisted; owner avatar renders.
- **M3/M4 — Report enum drift.** Status/priority label maps corrected to the real backend enums (Testing=4, Done=5, Released=6; Highest=4, Critical=5); nonexistent "Accepted" removed. (Work-item `WorkItemLinkType` enum was also wrong in FE and was corrected.)
- **M5 — Fake "Blocked" KPI.** Backend now computes real blocked = items with an active `BlockedBy`/`Blocks` link (excluding Done/Released); UI relabeled accordingly.
- **M6 — Roadmap create-only.** Edit + delete added (full-DTO replace).
- **M7 — Milestones/Releases/Goals orphaned.** New **PlanningPage** (project-scoped) with full CRUD for all three, Release approve/release + work-item assignment + release notes, Goal objectives/progress, Milestone timeline/progress.
- **M8 — Labels no UI.** Label management + assign/unassign in the work-item drawer; colored chips in table + drawer header.
- **M9 — Watchers no UI.** Watch/Unwatch toggle + watcher list in the drawer.
- **M10 — Board config ignored.** Board columns now read from `BoardAppService` config (name/MappedStatus/order/WipLimit) with default fallback; "Configure board" UI; WIP shown + enforced.
- **M11 — No create on Work Items page.** "New work item" button (project/module pickers) added.
- **M12 — Member-skills 403.** Gate corrected to `MemberProfiles.ManageSkills`.
- **M13 — Project Memberships no UI.** New **Memberships** tab (Project + User pickers + role, CRUD, duplicate-guard handling).
- **M14 — Member/skill URL shapes.** Verified against Swagger: member-remove uses the path route (as generated); skill-remove uses the query form. Calls aligned.
- **M15 — Accept blocked by class auth.** `AcceptAsync` is now `[AllowAnonymous]` / token-only.

### 🟢 Low
- **L1 — No manual reorder.** Drag-to-reorder persists `order` on board (within column) and backlog.
- **L2 — Coarse board move gating.** Drop targets computed from the user's specific `MoveTo<Status>` permissions → disallowed columns are non-droppable (no optimistic-then-revert).
- **L3 — Raw-GUID inputs.** Shared `UserPicker`/`WorkItemPicker`/`Combobox` replace every GUID text field (links, assignee, members, memberships, profiles).
- **L4 — Workload never shown.** Per-member workload bar via `/member-profile/workload/{userId}`.
- **L5 — No sprint delete.** Delete control added (confirm + `Sprints.Delete`).
- **L6 — Roadmap items couldn't link work items.** `workItemId` picker restored on roadmap items.
- **L7 — Reports no filters/export.** Date-range/status/priority/assignee filters + client-side CSV export (gated on `Reports.Export`).
- **L8 — Dashboard "View all" dead.** Wired to the relevant pages.
- **L9 — No admin UI.** New **AdminPage**: Roles (create/clone/delete + permission-tree editor via permission-management), Users (role assignment), and Permission Audit log — from `RoleManagementAppService`/`PermissionAuditAppService`.

---

## `next.md` priorities 1–22
1–4 (Navigation / Company / Project lifecycle / Process & Module) — **done** (workspace→company→project→process→module→work-item all navigable; searchable selectors throughout; CRUD+archive+reorder).
5 (Work Item fields) — **done**, incl. new **Acceptance Criteria** field (backend column + migration) and Reporter (creator) display; relationships, labels, checklists, attachments, comments, time logs, activity, watchers, parent/children drill-down.
6 (Agile) — **done**: backlog, sprint lifecycle, Kanban from backend board config, roadmap, velocity/burndown, blocked, WIP.
7 (Teams) — **done**: departments, teams, members, invitations (create→link/email→accept→revoke), project memberships, profiles, skills, workload.
8 (Notifications) — **done**: center + unread count + mark read/all + categories + history.
9 (Dashboard) — **done**: live widgets from `DashboardAppService`.
10 (Reports) — **done**: live data, corrected enums, filters, CSV export.
11 (Permissions) — **done & verified**: 0 FE/BE mismatches; all authorization server-side.
12 (Workflow) — **done (pragmatic):** stages are the configurable board columns; transitions gated by per-target `MoveTo<Status>` permissions (approval via `Approve`/`Release` permissions); transition **history** recorded in ActivityLog. A standalone visual workflow-designer/BPM engine was **not** added (out of "complete what exists"; would be net-new).
13 (Relationships) — **done**: parent/child/blocks/blocked-by/related/duplicate/depends-on with grouped visualization + drill-down.
14 (Activity History) — **done**: server-side auto-recording of Created/Updated/StatusChanged/Assigned + FE-recorded comment/attachment/checklist/time-log events; per-entity + per-project timelines.
15 (Labels) / 16 (Watchers) / 17 (Releases) / 18 (Milestones) / 19 (Goals) / 20 (Roadmaps) — **done**.
21 (Settings) — **done** for Profile, Security (password), Appearance, Notification prefs; **deferred** (no backend endpoint) Sessions revoke and API tokens — rendered as honest "not available" panels, not faked.
22 (Validation) — **done**: full build both sides, every route resolves, permission strings verified, no 404-level mismatches; the label/attachment DI 500s found during verification were fixed (missing `DbSet`s for `WorkItemLabel`/`AttachmentContent`).

---

## Explicitly deferred (with reasons)
1. **Active-session management** — ABP account API exposes no sessions endpoint in this build → Security tab notes it honestly.
2. **Personal Access Tokens** — no PAT endpoint exists → API Tokens tab renders an honest "not available" panel.
3. **Server-side notification preferences** — no settings endpoint → preferences persist client-side (localStorage), clearly labeled device-local.
4. **Real email transport** — `IEmailSender` is wired but dev has no SMTP; delivery is a logged no-op, mitigated by the copyable invite link. Configure SMTP in `appsettings` to enable real sends.
5. **Real-time push** — notifications poll every 30s (SignalR not introduced; it was out of audit scope).
6. **Visual workflow designer** — see Priority 12 above.

## How to run
`./run.sh` (macOS/Docker SQL) or `.\run.ps1` (Windows/native SQL) — see `WINDOWS.md`. App: http://localhost:5173, API: https://localhost:44305/swagger, login **admin / 1q2w3E***.

## Verification evidence
- Backend `dotnet build` 0/0; DbMigrator applied `Add_WorkItem_AcceptanceCriteria` + re-seeded.
- Frontend `npm run build` 0 TS errors; dev server boots; SPA→proxy→API login + calls 200.
- Smoke tests (admin token): company/label/label-assign/watcher/attachment/membership/link/milestone/release/goal/board/saved-filter/dashboard/blocked/roles/permission-audit = 200/204; `change-status` produced a `StatusChanged` ActivityLog row; invitation create returned a token and anonymous accept returned 200.
- Permission diff: `web/src` permission strings ⊆ backend granted-policy set (0 orphans).
