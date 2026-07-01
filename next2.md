# Build Prompt (Phase 2) — Deliver the Build → QA → Sign-off Pipeline

You are the Lead Software Architect and Principal Engineer. Phase 1 (`next.md`) completed, integrated, and stabilized the generic tracker: every backend module is now surfaced in the UI, navigation is complete, permissions match, and there are no placeholder pages or dead buttons.

**Phase 2 is different.** `next.md` was about *completing what exists*. This document is about *building what is missing* — the features that make this product the tool described in `meeting.md` rather than a generic Jira clone.

## Ground rules (unchanged from Phase 1)

- Treat `meeting.md` as the product vision and this document as the prioritized work list. Treat the verified gap analysis (below) as the source of truth for the current state.
- Do **not** redesign the architecture. Preserve ABP Framework, Entity Framework Core, Microsoft SQL Server, React + TypeScript.
- Use ABP best practices: domain entities + domain events, `PermissionDefinitionProvider`, EF Core migrations, AutoMapper profiles, `CrudAppService` where it fits.
- Never replace working functionality. Extend it.
- Every backend capability must be reachable and usable from the UI, end-to-end. No placeholders, no TODOs, no mock data, no hardcoded values.
- Nothing requires manually entering GUIDs — every reference uses a searchable selector.
- All authorization and all data scoping enforced **server-side**. The UI never becomes the security boundary.
- Every new field/state must persist, roll up, and display correctly.

## Why this phase exists (verified findings)

The current system implements the generic scaffolding (hierarchy, sprints, kanban, time logging, reports, burndown, attachments, standups, a notification store) but **none** of the distinctive delivery-pipeline requirements from `meeting.md`. Confirmed against the code:

- No two-sided completion. `WorkItem` has a single `Status`; no dev-complete vs QA-verified separation.
- No QA-certified / PO-sign-off / bug-bounce workflow. `WorkItemStatus` is a flat linear ladder (Backlog/Todo/InProgress/Review/Testing/Done/Released).
- No proposed-vs-agreed estimate negotiation. Only a single estimate + time burn.
- No hierarchical progress roll-up and no "developed vs verified" distinction. Only a flat project-level `done/total` %.
- No server-side data scoping. Every authorized user sees every row. `ProjectMembership` and `ResourceAuthorizationService.IsInResourceRoleAsync` exist but are never used for filtering.
- No workflow notifications. `WorkItemStatusChangedEvent` is published (`WorkItem.cs`) but has **no handler**; `NotificationAppService.CreateAsync` has **no callers**.
- No git integration, no last-deployed/last-pushed, no process templates, no walkthrough scheduling, no internal-vs-client state boundary.

Phase 2 closes these gaps.

---

## Priority 1 — Two-sided completion model (the core requirement)

Completion is **two-sided** and the two sides are **never merged into one "done."** Track them separately on every work item:

- `DeveloperComplete` (bool) + `DeveloperCompletedAt` + `DeveloperCompletedBy` — the builder's claim that their part is finished.
- `QaVerified` (bool) + `QaVerifiedAt` + `QaVerifiedBy` — QA's independent confirmation.
- `PoSignedOff` (bool) + `PoSignedOffAt` + `PoSignedOffBy` — Product Owner sign-off for production items.

Rules to enforce in the domain (`WorkItem` aggregate):

- A work item is **not** 100% complete until `QaVerified` is true (and `PoSignedOff` for production-bound items).
- `DeveloperComplete` alone never marks an item done; it is a distinct, visible state.
- Marking `DeveloperComplete` requires the assignee (or a permitted role); `QaVerified` requires a QA permission; `PoSignedOff` requires a PO permission. These are new permissions in the Hierarchy/WorkItems group.
- Setting `QaVerified = false` (a rejection) must require an attached feedback note (see Priority 2).

Everywhere a work item's completion is shown (lists, board cards, drawer, dashboards, reports), **distinguish "Developed" from "Verified & Validated"** — two indicators, not one.

Add EF migration, DTO fields, AutoMapper mappings, and surface all three states in the work-item drawer with role-gated action buttons ("Mark developer-complete", "QA verify / reject", "PO sign off").

## Priority 2 — QA / PO gated status workflow with bug bounce-back

Replace the flat linear ladder with the delivery pipeline from `meeting.md`, applied **per task and per process**:

```
Assigned → Pending → In Development → Ready for Testing → In QA →
   ├─ Bug     → back to In Development  (carries QA feedback)
   └─ Passed  → QA Certified → PO Review → Ready for Production → Done
```

Implement:

- Extend/replace `WorkItemStatus` (`DevTracker.Domain.Shared/Enums/DevTrackerEnums.cs`) with these states. Preserve a migration path from existing statuses (map InProgress→In Development, Testing→In QA, Review→PO Review, Done→Done, etc.); do not lose existing data.
- Model transitions explicitly (allowed transitions + required permission per transition), building on the existing `ChangeStatus` guard in `WorkItem.cs`. Use `roles.md` as the transition-permission map: Developer moves Todo/Pending→In Development→Ready for Testing; Tech Lead/QA move In QA→QA Certified or →Bug; PO moves PO Review→Ready for Production; etc.
- **Bug path:** moving from In QA to Bug returns the item to **In Development**, requires a `QaFeedback` note, attaches that feedback to the item, and the developer sees it prominently. Store bug/rejection feedback as first-class records with author + timestamp, not free text lost in a comment.
- A task **cannot** count as complete until QA Certified; a production item **cannot** ship until PO-signed (ties to Priority 1 flags).
- Keep this configurable per Priority 12 of `next.md` (admin-configurable stages/transitions) rather than hardcoding role names in domain logic — drive movement by permissions.

## Priority 3 — Proposed vs agreed estimate negotiation

The builder owns the estimate; the project office negotiates it. Store **both** values and make the proposal→agreement step explicit.

- Add to `WorkItem`: `ProposedEstimateMinutes` + `ProposedBy` + `ProposedAt`, and `AgreedEstimateMinutes` + `AgreedBy` + `AgreedAt`. Keep the existing `OriginalEstimate`/`Remaining`/`TimeSpent` (actuals) — these are separate from estimate negotiation; do not conflate them.
- Flow: Developer/Team Lead **proposes** an estimate → Project Office **reviews and agrees** (or requests revision). Neither side imposes. Surface a small negotiation UI on the work item (propose field for builders, agree/revise for project office), gated by new permissions.
- Show both numbers wherever estimates appear; roll up **agreed** estimates for planning and **actuals** for burndown.

## Priority 4 — Hierarchical progress roll-up

Auto-roll-up progress **subtask → task → process → project**, computed server-side, reflecting the two-sided truth.

- Compute each container's progress from its children, recursively (subtask→task via `ParentWorkItemId`; task→module→process; process→project). Do not use the current flat project-wide `done/total`.
- **Partial credit is configurable.** Default: an item that is `DeveloperComplete` but not `QaVerified` contributes **~50%**; `QaVerified` contributes 100%; not-yet-developed contributes 0%. Make the partial-credit weight a configurable setting (ABP settings).
- Everywhere progress is shown, expose **two roll-ups**: **% Developed** and **% Verified & Validated** — management must see the real picture, not developer claims.
- Update `DashboardAppService`, `ReportAppService`, and `ChartAppService` to consume the roll-up. Weight by agreed estimate or story points where available; fall back to item count.

## Priority 5 — Server-side data visibility scoping (critical)

Developers must see **only** work assigned to them / projects they are members of. Team Lead / Project Office / Director see across all projects. This must be enforced in the data layer, not the UI.

- Wire the **existing but unused** infrastructure: `ProjectMembership` and `ResourceAuthorizationService.IsInResourceRoleAsync`. Currently no `Get*ListAsync` / `CreateFilteredQueryAsync` filters by the current user.
- Add membership-based filtering to `CreateFilteredQueryAsync` in `WorkspaceAppService`, `CompanyAppService`, `ProjectAppService`, `ProcessAppService`, `ModuleAppService`, and `WorkItemAppService`: a user without a global "view all" permission sees only workspaces/companies/projects they are a member/owner of, and only work items within those (or assigned to them).
- Introduce explicit "view all / cross-project" permissions for the oversight roles (Executive, Administrator, Project Office/Manager, Team Lead per `roles.md`); everyone else is scoped.
- Prefer an ABP global query filter / `IDataFilter` for project scoping so it can't be bypassed by a client-supplied param. The `AssigneeId` filter must not be the security boundary.
- Verify with the existing `api-rbac-tester` / `workflow-tester` agents: a Developer token must not be able to list another project's items.

## Priority 6 — Workflow-driven notifications

Make notifications actually fire on delivery events, using the existing store.

- Add an `ILocalEventHandler<WorkItemStatusChangedEvent>` (the event is already published in `WorkItem.cs:158` but has no handler) that calls `NotificationAppService.CreateAsync` (currently uncalled) to produce notifications.
- Required triggers (from `meeting.md`): **Ready for Testing → notify assigned QA**; **Bug / rejection → notify the developer** (with the QA feedback); **QA Certified / PO Signed → notify the relevant parties** (reporter, PO, watchers).
- Integrate with **Watchers** (Priority 16 of `next.md`): watchers of an item receive its notifications. Integrate assignment/mention/comment notifications per `next.md` Priority 8.
- Notifications must appear in the Notification Center with unread count, categories, and mark-read — the UI shell from `next.md` Priority 8 consumes them.

## Priority 7 — Git integration

- Add a **webhook endpoint** (a dedicated controller, anonymous but signature-verified, e.g. GitHub/GitLab `X-Hub-Signature`) that receives commit/push events.
- Persist a `Commit` record: author, timestamp, message, repo, branch, SHA, and a link to the relevant work item (parse the task key/ID from the commit message, matching the project `key`).
- Surface commit/push activity **on the work item** (a Commits tab/section in the drawer) and on a **per-developer activity feed**.
- Add **`LastPushedAt`** (per work item) and **`LastDeployedAt`** (per project/release) and surface "last deployed / last pushed" on dashboards and the management view, so reviewers see real movement rather than trusting developer claims.
- The workflow expectation is record-only: the system logs the event; it does not gate commits.

## Priority 8 — Process reusability / templates

- Allow saving a **Process together with its task/subtask breakdown** as a reusable **template**, and instantiating that template onto a new project (deep-copy the structure, reset statuses/assignees/dates).
- Add template CRUD + an "Instantiate onto project" action with a searchable project selector. Model after the existing clone pattern (`RoleManagementAppService.CloneRoleAsync`) but for Process trees.

## Priority 9 — Context resources on tasks *and* processes

- **File attachments:** the generic `AttachmentAppService` already stores real uploads keyed by `EntityType`/`EntityId`, but the frontend only wires `EntityType = 'WorkItem'`. Extend the UI so **Processes** (and Modules) also support attachments.
- **External reference links:** add the ability to attach **external URL/reference-document links** (title + URL) to work items **and** processes. This is distinct from `WorkItemLink` (which links work-item-to-work-item internally). Introduce a `ReferenceLink` concept or extend attachments to support a URL type.
- Goal (from `meeting.md`): the assignee has the context needed to execute without chasing people.

## Priority 10 — Weekly walkthrough scheduling

- Add a **Walkthrough** (or Review Session) feature: schedule a recurring ~30-minute per-builder session, record notes, and review outcomes **against a specific process or task**.
- Distinct from daily Standups (which already exist). A walkthrough references a builder + a process/project, has a scheduled cadence, and stores notes + outcome records over time.
- Notify participants of upcoming sessions (via Priority 6).

## Priority 11 — Internal vs client-facing state boundary

- Add an explicit **visibility state** distinguishing **internal (raw dev)** from **client-facing / validated** on work items (and processes/releases where relevant) — e.g. `ClientVisible` gated on PO/business validation.
- Half-finished work must never be exposed to a `Client` role. Enforce server-side: `Client`/`Guest` scoped queries return only client-visible, validated items.
- This complements RBAC visibility (Priority 5): scoping decides *which projects*; this decides *which items within them are client-safe*.

## Priority 12 — Delivery views & schedule-variance

Complete the four views from `meeting.md`, consuming the roll-up (Priority 4) and scoping (Priority 5):

1. **Management dashboard** — per-project **% Developed vs % Verified**, **on-track vs behind** with an explicit schedule-variance number ("behind by X"), remaining work, and where a project is slipping. Add a multi-project roll-up (not just single-project via selector).
2. **Developer view** — a dedicated "My Work" page: my tasks across my projects, server-scoped to me (not a client-supplied `AssigneeId`).
3. **Team-Lead cross-project view** — all people × all projects, with filters (status, project, ready-for-X) and a performance roll-up.
4. **Sprint board** — scope the existing Kanban to the **current sprint**. The `useWorkItems` hook already accepts `sprintId` and the backend already filters on it (`WorkItemAppService`); the board simply never passes it. Wire it, and add a sprint selector defaulting to the active sprint.

Add an explicit **on-schedule / behind / by-how-much** indicator (schedule variance) to the management dashboard and status-update reports — currently only implicitly readable from burndown.

---

## Final acceptance criteria

The product must now behave like the tool `meeting.md` describes, not a generic tracker:

- Completion is visibly **two-sided** everywhere: "Developed" and "Verified & Validated" are always distinct; nothing reads 100% until QA-verified (and PO-signed for production items).
- The **Assigned → … → QA Certified → PO Review → Ready for Production → Done** workflow works per task and per process, with a real **bug bounce-back carrying QA feedback**.
- Estimates store **both proposed and agreed** values via an explicit propose→agree step.
- Progress **rolls up** subtask→task→process→project with configurable partial credit and the developed/verified split.
- **Data is scoped server-side**: a Developer sees only their assigned work/projects; oversight roles see everything. The `AssigneeId` param is not the security boundary.
- Delivery events **produce real notifications** to QA / developer / PO / watchers.
- **Git commits/pushes** are captured via webhook, linked to tasks, shown per developer, and **last deployed / last pushed** is visible.
- Processes are **reusable as templates**; tasks and processes carry **attachments and reference links**; **walkthroughs** can be scheduled with notes.
- An **internal vs client-facing** boundary prevents unvalidated work from reaching clients.
- The **four delivery views** (management, developer, team-lead cross-project, sprint board) exist and consume live, scoped, rolled-up data with an explicit on-track/behind variance.

Before considering Phase 2 complete, run a full audit against `meeting.md` and confirm every requirement is implemented end-to-end (UI → API → domain → persistence) or explicitly documented as deferred. Preserve everything Phase 1 delivered; add nothing that isn't in `meeting.md` or required to make these features work.
