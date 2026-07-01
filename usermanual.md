# DevTracker — User Manual Design Brief

> **This document is a prompt for Claude Design.** Your job is to produce a polished, illustrated end‑user manual for **DevTracker**. The full source code is attached — use it to understand every screen, then **draw accurate UI illustrations/mockups yourself** for each feature (you do not need real screenshots; render the interface from the code: the React components in `web/src`, the design tokens/Tailwind theme, the `lucide-react` icons already in use, and the layout of each page). Every chapter below should pair clear written instructions with a rendered picture of the relevant screen, dialog, or flow.
>
> **Target state.** The manual documents DevTracker **as fully implemented per `next.md`** — every backend module surfaced in the UI, no placeholders, no dead ends, the complete Workspace→Company→Project→…→Subtask hierarchy navigable. Describe the finished product, not the current partial state. Where the code shows a component that `next.md` says will be completed (e.g. company management, notifications, dashboard, settings), document the completed behavior.

---

## 1. About the product (context for the manual's intro)

**DevTracker** is an enterprise **Developer Project Management Platform** for real software teams — a Jira/Linear‑class tool. Teams use it to organize work in isolated **workspaces**, group work by **company** and **project**, break delivery into **processes** and **modules**, and track execution through a full agile stack (backlog, sprints, kanban board, roadmap, releases, milestones, reports) with collaboration (comments, checklists, attachments, time logs, labels, watchers, activity history), team management, standups, notifications, and role‑based access control.

**Technology (mention only lightly, in an intro/architecture sidebar — this is an end‑user manual, not a dev doc):** React + TypeScript frontend, ABP Framework + .NET 9 + Entity Framework Core + SQL Server backend, JWT auth with refresh tokens, and a granular RBAC permission system.

**The core organizing hierarchy** (make this a hero diagram early in the manual):

```
Workspace → Company → Project → Process → Module → Epic → Feature → Task → Subtask
```

Users navigate naturally down and back up this tree. Workspace cards open **Workspace Details**; project cards open **Project Details**; work items nest into epics/features/tasks/subtasks with parent/child and dependency relationships.

---

## 2. Audience, tone, and voice

- **Primary audience:** working software teams — developers, tech leads, QA, project managers, product owners, designers, business analysts, and executives/clients. Mixed technical fluency.
- **Tone:** clear, friendly, professional, task‑oriented. Second person ("You can…", "To create a workspace…"). Short sentences. No marketing fluff, no internal jargon.
- **Every feature is documented as a task the reader wants to accomplish** ("How to plan a sprint", "How to invite a teammate"), followed by what they'll see and the result.
- Call out **who can do what** wherever a permission gates an action (see the Roles chapter and RBAC appendix). If a button is hidden for a role, say so.

---

## 3. Deliverable format & visual direction

- **Format:** a single cohesive manual, chapter‑structured, with a table of contents, cross‑links, and a searchable glossary. Long enough to be complete, chunked so any task is findable in seconds.
- **Illustrations you render yourself** from the codebase, matching DevTracker's actual look:
  - **App shell:** left sidebar with grouped nav (sections **Overview / Delivery / Collaboration / Insights / System**), a top bar with a global search box ("Search or jump to…", ⌘K), a notifications bell, a theme (light/dark) toggle, and a user avatar menu. Reproduce this chrome consistently in every screen illustration.
  - **Design language:** clean, modern, rounded cards, soft shadows, an indigo/violet primary accent (`#6366f1`), status badges, avatars, and the exact `lucide-react` icon set the code imports (e.g. `LayoutDashboard`, `Boxes`, `FolderKanban`, `CheckSquare`, `Columns3`, `ListTodo`, `Timer`, `Map`, `Users`, `BarChart3`, `Settings`). Use both **light and dark mode** examples where it helps.
  - **Illustration types to produce:** full‑page screens, modal dialogs (create/edit forms), the kanban board with cards, tables with rows, the work‑item detail drawer with its tabs, empty states, dropdown menus, the command palette, and flow diagrams for multi‑step processes (invitation lifecycle, sprint lifecycle, workflow transitions).
  - **Annotations:** use numbered callouts on complex screens (e.g. the work‑item drawer) that key to a numbered list in the text.
- **Consistency:** define a small set of reusable visual conventions up front — an "info" note style, a "tip" style, a "permission required" badge, and a "caution" style for destructive actions (delete/archive) — and use them throughout.

---

## 4. Manual structure (chapters)

Produce the manual in this order. For each chapter, the sub‑bullets are the sections to write **and illustrate**.

### Chapter 1 — Welcome & Getting Started
- What DevTracker is and who it's for; the value proposition in a paragraph.
- The hierarchy hero diagram (Workspace→…→Subtask).
- **Signing in:** the login screen (email + password), what happens on success, session/refresh behavior (you stay signed in; expired sessions return you to login).
- A tour of the **app shell**: sidebar navigation groups, top‑bar search/⌘K command palette, notifications bell, theme toggle, and the user menu (Profile, Settings, Log out).
- **Global search & the command palette:** how ⌘K (or clicking the search box) lets you jump to any page and search across projects, work items, and people.
- Light vs dark mode.

### Chapter 2 — Core Concepts & the Hierarchy
- Define each level: **Workspace, Company, Project, Process, Module, Epic, Feature, Task, Subtask** — what each is for and how they nest.
- Explain **status** (Active/Archived etc.), **ownership**, and **membership** as cross‑cutting ideas.
- Explain the universal capabilities every list/detail page supports: **Create, Edit, Delete, Archive, Restore, Search, Filter, Sort, Pagination.** Show the standard toolbar once so later chapters can reference it.

### Chapter 3 — Workspaces
- The **Workspaces** page: grid of workspace cards, search, "New workspace".
- **Creating / editing / deleting / archiving** a workspace (the workspace modal: title, slug, description, color, status, owner).
- **Opening a workspace → Workspace Details**, with its tabs: **Companies, Projects, Members, Activity, Settings.** Document each tab's purpose and actions.
- Assigning a workspace **owner** and **members** (searchable people pickers — never raw IDs).

### Chapter 4 — Companies
- Managing companies **inside a workspace**: Company List, Create, Edit, Delete, Assign Owner, Assign Members.
- **Company Dashboard** and the list of **projects under a company**.
- How company selection integrates into **project creation** (you pick the company with a searchable selector).

### Chapter 5 — Projects
- The **Projects** page: cards with key/color/workspace, search, filter by workspace and status, "New project".
- **Creating a project** (workspace → company → title → key → color → status → owner, all via selectors).
- **Project Details** and its tabs: **Overview, Processes, Modules, Work Items, Backlog, Sprint, Roadmap, Releases, Milestones, Goals, Reports, Members, Files, Activity, Settings.** Give each tab a short "what you do here" section; deep tabs get their own chapters and are cross‑linked.

### Chapter 6 — Processes & Modules
- What processes (workflow phases) and modules (groupings of work) are, and how modules attach to a process.
- Full lifecycle: **Create, Edit, Delete, Archive, Restore, Assign Owner, Move, Reorder, Search**, and the **relationship visualization** between processes/modules.
- The create/edit modal fields (title, description, status, order, parent process for modules).

### Chapter 7 — Work Items (Epics, Features, Tasks, Subtasks, Bugs)
- The **Work Items** page: table with search/filter/sort, create button, row → **work‑item detail drawer**.
- **Creating a work item** (type, title, project/module via selectors, priority, assignee, etc.).
- The **detail drawer**, documented tab by tab with a numbered/annotated illustration:
  - Fields: **Type, Status, Priority, Assignee, Reporter, Description, Acceptance Criteria, Story Points, Version.**
  - **Relationships:** Parent, Children, Dependencies, **Blocks / Blocked By**, Related, Duplicate — and how the relationship graph is visualized (via searchable pickers, never GUIDs).
  - Associations: **Sprint, Epic, Module, Process, Milestone, Release.**
  - Collaboration tabs: **Comments, Checklist, Labels, Attachments (upload/download), Time Logs, Watchers, Activity.**
- Emphasize: everything is editable, persists, and displays correctly.

### Chapter 8 — Agile Delivery
Split into clearly separated sections, each illustrated:
- **Backlog:** ranking/prioritizing, assigning to sprints, filtering — using drag‑to‑rank and searchable pickers.
- **Sprint Planning & Lifecycle:** create sprint, add work items, **Start** and **Complete**, capacity.
- **Kanban Board:** columns come from **backend board configuration** (not hardcoded), WIP limits, drag‑and‑drop between columns (status changes persist), card anatomy. Note that some moves require specific permissions (see Roles).
- **List View.**
- **Roadmap:** create/edit/delete roadmaps, timeline/lanes, **link work items**, milestones, dependencies, progress.
- **Charts:** **Velocity, Burndown, Capacity, Blocked Work** — all from live data.

### Chapter 9 — Releases, Milestones & Goals
- **Releases:** CRUD, release planning, assigning work items, release notes, release status.
- **Milestones:** CRUD, timeline, progress, associated work.
- **Goals:** CRUD, progress, associated projects and work.

### Chapter 10 — Standups
- Submitting a daily standup (Yesterday / Today / Blockers) for a project.
- Viewing **my standups** and the **team feed** (by date).
- **Who can submit vs view** (Developers, Tech Leads, Project Managers submit; Product Owners/Executives/Admins view) — reference the Roles chapter.

### Chapter 11 — Teams & People
- **Departments:** CRUD.
- **Teams:** create teams, add/remove members (searchable pickers), roles within a team.
- **Member Profiles:** profile details, **Skills** (add/remove with level), and **Workload** (capacity, availability, assigned work).
- **Project Memberships:** assigning people to projects and their project roles.
- **Invitations — full lifecycle** (illustrate as a flow diagram): **Create → Email delivery → Accept / Reject → Revoke → Expiration**, with permission validation at each step.

### Chapter 12 — Notifications
- The **Notification Center** opened from the bell: unread count, list, **Mark Read / Mark All Read**, notification history.
- **Categories:** assignment, mention, comment, status update, sprint events, permission events.
- How notifications tie to watchers and assignments.

### Chapter 13 — Dashboard
- The personalized dashboard with **live** widgets: **My Tasks, Assigned Work, Recent Activity, Project Summary, Sprint Summary, Workload, Blocked Items, Upcoming Deadlines, Project Health** — all fed by real data.
- How to read each widget and drill in.

### Chapter 14 — Reports & Analytics
- Reports available: **Project Progress, Sprint Progress, Developer Workload, Time Tracking, Blocked Tasks, Completed Tasks, Velocity, Burndown.**
- **Filtering** (date range, project, user, status, priority) and **Export**.
- How to interpret each chart; note that **status/priority labels reflect the real backend values** (Backlog, Todo, In Progress, Review, Testing, Done, Released; priorities Lowest→Highest→Critical).

### Chapter 15 — Roles, Permissions & Access
- Plain‑English explanation of RBAC: users have one or more **roles**; **permissions** decide what you can see and do; access can be scoped to a company/workspace/project/resource.
- **Role catalog** (see appendix table): Executive, Administrator, Product Owner, Project Manager, Tech Lead, Developer, QA Engineer, UI/UX Designer, Business Analyst, Support Engineer, Client, Guest — with a one‑line "what this role is for" each.
- The **task workflow** and who can move work between stages (Backlog→Todo→In Progress→Review→Testing→Done→Released).
- For administrators: managing users, roles, custom permissions, cloning roles, and the **audit log** (permission/role/assignment/denied‑access/approval/workflow events).

### Chapter 16 — Settings
- **User Profile**, **Notification Preferences**, **Theme**, **Security** (password, sessions, API tokens).
- **Organization / Workspace / Project Settings** and where each lives.

### Chapter 17 — Workflow & Automation (admin)
- Configuring workflow stages, transition rules, approval stages, and required permissions for transitions; viewing transition history.

---

## 5. Appendices (render as reference tables/diagrams)

- **A. Role → permission matrix.** A table with roles as rows and capability groups as columns (Projects, Sprints, Work Items, Standups, Reports, Users/Roles, Settings, Releases…), marking Full / View / None. Source of truth for role capabilities:

| Role | Scope / purpose | Can create/manage delivery | Standups | Reports & dashboards | Admin (users/roles/settings) |
|---|---|---|---|---|---|
| **Administrator** | Full system access | ✅ everything | View | ✅ | ✅ |
| **Executive** | Company‑wide visibility | View only | View | ✅ | ❌ |
| **Product Owner** | Owns product delivery | ✅ projects/epics/backlog/sprints, approve work | View all | ✅ | ❌ |
| **Project Manager** | Runs assigned projects | ✅ assigned projects, sprints, milestones | Submit + view | ✅ | ❌ |
| **Tech Lead** | Technical leadership | ✅ technical tasks, move to Review, assign | Submit + review | Team metrics | ❌ |
| **Developer** | Builds the work | Create/update tasks, move through workflow, log time | Submit | Own work | ❌ |
| **QA Engineer** | Quality gate | Create bugs, move Testing→Done, reject | — | — | ❌ |
| **UI/UX Designer** | Design work | Create/manage design tasks, upload mockups | — | — | ❌ |
| **Business Analyst** | Requirements | Create requirements/user stories/acceptance criteria | — | — | ❌ |
| **Support Engineer** | Support intake | Create support tickets, escalate bugs | — | — | ❌ |
| **Client** | External stakeholder | View assigned/approved work, comment, upload | ❌ (no standups/metrics) | Limited | ❌ |
| **Guest** | Read‑only | Read explicitly shared resources only | ❌ | ❌ | ❌ |

- **B. Workflow diagram.** Backlog → Todo → In Progress → Review → Testing → Done → Released, annotated with which role performs each transition (Developer: Todo→In Progress→Review; Tech Lead: Review→Testing; QA: Testing→Done; Product Owner: Done→Released).
- **C. Keyboard shortcuts.** ⌘K / Ctrl‑K (command palette / search), ⌘B / Ctrl‑B (toggle sidebar), and any others surfaced in the code.
- **D. Status & priority reference.** The real work‑item statuses and priorities and their badge colors.
- **E. Glossary.** Workspace, Company, Project, Process, Module, Epic, Feature, Task, Subtask, Sprint, Backlog, Story Points, Velocity, Burndown, WIP limit, Watcher, Label, Milestone, Release, Goal, Standup, RBAC/permission/policy.
- **F. Troubleshooting / FAQ.** "A button is missing" (likely a permission — see your role), "I can't create a project" (a workspace needs a company first), "My session expired", "I'm not receiving notifications", etc.

---

## 6. Writing rules for every section

1. Lead with the **user goal**, then the **steps**, then **what you'll see / the result**.
2. Reference UI elements by their **real labels and icons** as they appear in the code (e.g. the "+ New workspace" button, the "…" kebab menu, the "Processes / Modules / Work Items" tabs).
3. Pair each meaningful step or screen with a **rendered illustration**.
4. Flag **permission‑gated** actions with the "permission required" badge and name the roles that have it.
5. Flag **destructive** actions (Delete, Archive) with a caution note and describe Restore where it applies.
6. Never instruct the user to type or paste a raw ID/GUID — all pickers are **searchable selectors**.
7. Keep every module's chapter **end‑to‑end**: creation, viewing, editing, deleting/archiving, and how it connects to neighboring levels of the hierarchy.
8. Assume the **finished, fully‑wired** application described in `next.md`: no placeholder pages, no dead buttons, no mock data, every backend module exposed in the UI.

---

**Output:** a complete, illustrated DevTracker user manual following the chapter structure above, with all UI pictures rendered by you from the attached codebase.
