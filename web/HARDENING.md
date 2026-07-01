# DevTracker Frontend Hardening — Build Contract (READ FIRST)

You are completing the DevTracker React SPA so every backend module is fully usable
end-to-end. The backend (ABP 9 / .NET 9) is LIVE at `https://localhost:44305`; the app
calls same-origin `/api/...` via the Vite proxy. Full schemas: `web/swagger.json`.
Source of truth for what's broken: `../audit.md`. Overall goals: `../next.md`.

## Absolute rules
- **No placeholders, no mock data, no TODO comments, no dead buttons.** Every control
  must call a real endpoint and reflect real state (loading/empty/error included).
- Preserve working functionality; do not redesign architecture or restyle the app.
- Match existing conventions: TanStack Query, React Hook Form, `@/lib/useApi` axios,
  `@/components/ui/*` primitives, Tailwind theme tokens (dark-mode aware), lucide icons.
- **Do NOT run** `npm run build` / `tsc` / `npm install` — sibling agents are editing the
  tree concurrently and shared `node_modules`/WIP would break. Write type-correct TS
  against the strict config (noUnusedLocals/Parameters, isolatedModules).
- Verify every request/response shape against `web/swagger.json` before wiring.

## Shared modules — IMPORT, don't duplicate
- `@/features/common` → `useToast()/toast*()`, `<Toaster/>` (already mounted globally),
  `UserPicker`, `WorkItemPicker`, `Combobox`. **Use these for any user/work-item selection
  — never require pasting a raw GUID** (audit L3).
- `@/components/ui` → Button, Input, Card, Badge, Avatar, Dropdown, Modal, Spinner, EmptyState.
- `@/features/auth` → `useAuth()` exposing `user`, `hasPermission(name)`, `login`, `logout`.
- `@/lib/useApi` → axios instance (baseURL `/api`, bearer attached, 401-refresh handled).

## Ownership — who edits what (NO cross-editing)
Each agent edits ONLY its listed folders/files. The integrator (not you) owns and will
wire these SHARED shell files — **do not edit them**; instead EXPORT the named components
listed in your task and the integrator imports them:
`routes/index.tsx`, `components/layout/navigation.ts`, `components/layout/Topbar.tsx`,
`components/layout/AppLayout.tsx`, `pages/ProjectDetailPage.tsx`, and the new
`pages/WorkspaceDetailPage.tsx`.
If you need a new route/nav item/tab, implement the PAGE or TAB component in your folder and
state in your final report exactly how it should be wired (path, nav label, section, icon).

## EXACT backend permission names (use verbatim in hasPermission)
Hierarchy `DevTracker.Hierarchy.<Res>.<Action>` where Res ∈ {Workspaces,Companies,Projects,Processes,Modules,WorkItems},
Action ∈ {Default,Create,Update,Delete,Assign,Approve,Reject,Archive,Restore,Export,Import,ManagePermissions};
WorkItems also: Move, MoveToInProgress, MoveToReview, MoveToTesting, MoveToDone, MoveToReleased.
Collaboration: Comments.{Default,Create,Update,Delete}; Attachments.{Default,Create,Delete};
Checklists.{Default,Manage}; Labels.{Default,Manage}; Links.{Default,Manage};
TimeLogs.{Default,Create,Update,Delete,View}; Watchers.{Default,Manage}; Activity.Default.
Agile: Sprints.{Default,Create,Update,Delete,Start,Complete,Plan}; Boards.{Default,Manage};
Milestones.{Default,Create,Update,Delete}; Releases.{Default,Create,Update,Delete,Release,Approve};
Goals.{Default,Manage}; Roadmaps.{Default,Manage}; Charts.Default.
Organization: Departments.{Default,Create,Update,Delete}; Teams.{Default,Create,Update,Delete,ManageMembers};
ProjectMemberships.{Default,Create,Delete,Assign}; Invitations.{Default,Create,Revoke}; MemberProfiles.{Default,Update,ManageSkills}.
Engagement: Standups.{Default,Submit,ViewAll,Delete}; Notifications.{Default,Manage};
SavedFilters.{Default,Manage}; Reports.{Default,Export}; Dashboards.Default; Analytics.Default.
Access: DevTracker.Access.{ManageRoles,ManagePermissions,ManageUsers,AssignResourceRole,ViewResourceMembers,ViewAuditLog}; CustomRoles.{Create,Update,Delete,Clone}.
(Prefix each with `DevTracker.<Group>.`) **These are the ONLY valid names. Never invent `.Edit`, `.Manage` where not listed, etc.**

## EXACT enum values (numeric)
WorkItemStatus: Backlog=0,Todo=1,InProgress=2,Review=3,Testing=4,Done=5,Released=6
WorkItemPriority: Lowest=0,Low=1,Medium=2,High=3,Highest=4,Critical=5
WorkItemSeverity: None=0,Trivial=1,Minor=2,Major=3,Critical=4,Blocker=5
WorkItemType: Epic=0,Feature=1,Task=2,Subtask=3,Bug=4,ChangeRequest=5,TechnicalDebt=6,Spike=7,Documentation=8
WorkItemLinkType: RelatedTo=0,Blocks=1,BlockedBy=2,DependsOn=3,DependencyOf=4,Duplicates=5,DuplicatedBy=6,ParentOf=7,ChildOf=8
ContainerStatus: Planning=0,Active=1,OnHold=2,Completed=3,Archived=4,Cancelled=5
SprintStatus: Planned=0,Active=1,Completed=2 ; BoardType: Kanban=0,Scrum=1
MilestoneStatus: Open=0,Reached=1,Missed=2 ; ReleaseStatus: Planned=0,InProgress=1,Released=2,Cancelled=3
GoalStatus: OnTrack=0,AtRisk=1,OffTrack=2,Achieved=3
InvitationStatus: Pending=0,Accepted=1,Declined=2,Expired=3,Revoked=4
AvailabilityStatus: Available=0,Busy=1,OnLeave=2,Unavailable=3
NotificationType: Mention=0,Assignment=1,StatusChange=2,SprintEvent=3,DueDateReminder=4,Comment=5,System=6

## Endpoint conventions (verified)
ABP conventional routes: `/api/app/<kebab-entity>` (GET list/POST) and `/app/<entity>/{id}` (GET/PUT/DELETE).
Custom actions seen in swagger include: `work-item/{id}/change-status?target=<int>`, `work-item/{id}/assign/{assigneeId}`,
`team/{id}/member` (POST) & `team/{id}/member/{userId}` (DELETE), `member-profile/skill/{userId}` (POST) & `member-profile/skill?userId=&skillId=` (DELETE),
`invitation/accept` (POST), `invitation/{id}/revoke`, `label/assign-to-work-item`, `label/from-work-item` (DELETE),
`label/work-item-labels/{workItemId}`, `notification/my-list|my-unread-count|mark-all-read|{id}/mark-read`,
`dashboard/project-dashboard/{projectId}`, `report/{project-progress|workload|overdue|blocked|status-breakdown}/{projectId}`,
`sprint/{id}/start|complete`, `release/{id}/approve|release`. Confirm exact query params in swagger.json.

## Definition of done for your slice
Every listed audit ID resolved; every control wired to a real endpoint and permission-gated
with a CORRECT permission name; loading/empty/error states present; report which shell wiring
the integrator must do (routes, nav, tabs) and list every file you created/edited.
