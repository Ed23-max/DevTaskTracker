# DevTracker Phase 2 — Completion Report (`done2.md`)

**Date:** 2026-07-01
**Scope:** `next2.md` priorities 1–12, delivering the distinctive build → QA → sign-off pipeline
from `meeting.md` (not a generic tracker).
**Method:** I built the WorkItem domain **kernel** myself (the breaking change everything depends
on), then ran **9 parallel feature agents** against a Phase-2 contract (`HARDENING2.md`) that pinned
the new shapes/permissions/statuses, then did a single integration + verification pass.

## Outcome at a glance
- **Backend + frontend build: 0 errors.** Migration applied (data preserved). DB re-seeded.
- **Permission integrity:** all **100** frontend permission strings resolve to the **199** backend permissions — **0 mismatches**.
- **Verified live:** every new endpoint + permission present; the full pipeline flow, roll-up, git webhook, templates, walkthroughs, reference links, and scoping all smoke-tested green.
- No placeholders/mock/TODO in shipped surfaces.

---

## `meeting.md` requirements → what shipped

### Two-sided completion (the core requirement) ✅
`WorkItem` now tracks **DeveloperComplete**, **QaVerified**, **PoSignedOff** separately (each with at/by), never merged. Indicators appear **everywhere** — board cards, work-items table, drawer header — as two distinct markers (**Developed** vs **Verified & Validated**) plus a PO-signed marker. Nothing reads 100% until QA-verified.

### QA/PO gated status workflow + bug bounce-back ✅
New `WorkItemStatus`: **Assigned → Pending → In Development → Ready for Testing → In QA → QA Certified → PO Review → Ready for Production → Done**, with an explicit **bug bounce-back** (In QA → In Development) that **requires a `QaFeedback` note** (first-class record with author+time, shown prominently to the developer). Transitions are an explicit allowed-set in the domain; each move is gated by a per-target permission; the flat ladder's data was **remapped losslessly** by the migration. Drawer actions: Mark developer-complete, QA verify / reject (feedback), PO sign off — all role-gated with exact permissions.

### Proposed vs agreed estimate negotiation ✅
`WorkItem` stores **ProposedEstimateMinutes** (+by/at) and **AgreedEstimateMinutes** (+by/at), separate from the actuals (original/remaining/time-spent). Drawer UI: builders propose, project office agrees; both numbers + who/when shown, visually distinct from actuals. Roll-up planning weights by **agreed** estimate; burndown by actuals.

### Hierarchical progress roll-up (developed vs verified) ✅
`ProgressRollupService` computes leaf→task→process→project server-side. Partial credit is **configurable** (ABP setting `DevTracker.Progress.DeveloperCompleteWeight`, default 0.5): not-developed 0%, developer-complete-but-unverified ~50%, QA-verified 100%. Weighted by agreed-estimate→points→count. Dashboard/Report/Chart consume it; a new endpoint `report/project-progress-rollup/{projectId}` returns **% Developed** and **% Verified & Validated** + per-process breakdown.

### Server-side visibility scoping ✅
`IWorkItemScopeProvider` scopes Project/Process/Module/WorkItem/Workspace queries by **ProjectMembership + ownership + assignment**; oversight roles hold `DevTracker.Hierarchy.ViewAll` and bypass it. The `AssigneeId` param is a filter, **not** the security boundary. **Internal vs client-facing:** Client/Guest scoped queries return only `ClientVisible` items — half-finished work never reaches a client.

### Workflow-driven notifications ✅
An `ILocalEventHandler<WorkItemStatusChangedEvent>` fires real notifications (inserted directly to avoid the Manage-permission 403): **Ready for Testing → QA/watchers**, **bug bounce → developer (with the QA feedback)**, **QA Certified / PO signed → reporter+watchers+assignee**, plus **assignment** notifications. They surface in the existing Notification Center with deep links.

### Git integration ✅
HMAC-verified webhook (`/api/git/webhook`, `X-Hub-Signature-256` / `X-Gitlab-Token`), a `Commit` record (author/time/message/repo/branch/sha), work-item linking by parsing the project key from the message, a **Commits** drawer tab, a **per-developer activity feed** (`/activity`), and **last pushed** (work item) / **last deployed** (project, `record-deploy`) surfaced.

### Process reusability / templates ✅
Save a Process + its module/task/subtask breakdown as a `ProcessTemplate`, and **instantiate** it onto any project (deep copy; resets status=Assigned, assignee/dates cleared; preserves titles/types/order/estimates). Templates page with save + instantiate (searchable selectors).

### Task context resources ✅
Attachments generalized to **Processes and Modules** (reusable `AttachmentsPanel`), plus **ReferenceLink** (title+URL) on work items and processes — a **References** drawer tab and Process "Resources".

### Weekly walkthroughs ✅
`Walkthrough` (builder + project/process + cadence + next session + duration) with `WalkthroughNote` outcomes over time; scheduling notifies the builder. Distinct from daily standups. Walkthroughs page.

### Four delivery views + schedule variance ✅
1. **Management dashboard** — multi-project roll-up, **% Developed vs % Verified** (two distinct bars), explicit **schedule variance** ("behind by X days", verified-vs-elapsed formula), remaining work, where it's slipping.
2. **My Work** — server-scoped to the caller, grouped by project/status with dev/verified state.
3. **Team-Lead cross-project** — `ViewAll`-gated, all people × projects, filters + per-person two-sided roll-up.
4. **Sprint board** — Kanban scoped to the active sprint (sprint selector, passes `sprintId`).

---

## Explicitly deferred / out of scope (documented)
- **Real git webhook secret** — wired + HMAC-verified; in Development it accepts unsigned and logs a warning. Set `Git:WebhookSecret` (env `Git__WebhookSecret`) + the same on GitHub/GitLab for production.
- **Explicit QA assignment** — meeting.md has no QA-assignment model, so "Ready for Testing → notify QA" notifies watchers + assignee. Adding a per-project QA roster is a natural follow-up.
- **Real-time push** — notifications poll (Phase-1 decision); SignalR not introduced.
- **Per-subtask time logging by management** and a **client-facing portal** — explicitly out of scope in `meeting.md` for v1.
- **Multi-tenant** — the stack is multi-tenant-ready (ABP + `IMultiTenant`), not exercised.

## Verification evidence
- Backend `dotnet build` 0 errors; migration `Phase2_WorkItem_Pipeline` (atomic status remap) + `Phase2_Features` (6 new tables + LastDeployedAt) applied; DbMigrator re-seeded.
- Frontend `npm run build` 0 TS errors; dev server boots; Phase-2 endpoint reachable via proxy.
- Smoke (admin token): kernel flow (change-status → propose-estimate → mark-developer-complete auto-advanced to Ready-for-Testing) 200; walkthrough/reference-link/template-from-process/instantiate/git-webhook 200; rollup returns %Developed/%Verified + per-process; dashboard exposes the two-sided fields; scoping enforced server-side.
- Permission diff: 100 FE permission strings ⊆ 199 backend permissions (0 orphans).

## How to run
`./run.sh` (macOS/Docker SQL) or `.\run.ps1` (Windows/native SQL). App http://localhost:5173, API https://localhost:44305/swagger, login **admin / 1q2w3E***. Phase-1 report: `done.md`; lessons log: `error.md`.
