# Build Prompt — Project & Delivery Tracking System

## Context
Build an internal-first project management and delivery-tracking tool for a software
development team that runs agile across multiple client projects. Long-term intent is to
productize it (a focused, lightweight alternative to Jira/Asana/Monday, built around a
strict **build → QA → sign-off** delivery pipeline). Design it data-frugal and deployable
on the team's own infrastructure. Multi-project from day one; multi-tenant-ready for later.

## Object model / hierarchy
- **Project** — name, description, milestones, timeline, owner.
- **Process** — the mid-level unit of work (≈ a feature). Reusable as a template.
- **Task** — a step within a process.
- **Subtask** — granular unit, mainly for the developer's own breakdown.
- **Sprint** — groups processes into a time-boxed cycle.

## Roles
Project Office / Project Manager · Team Lead · Developer · QA · Product Owner ·
Director/Management (view-only oversight).

## Responsibilities the tool must support
- **Project Office** creates the project, defines milestones, defines the high-level
  processes, and assigns processes to developers.
- **Developer / Team Lead** breaks a process down into tasks and subtasks and **proposes**
  time estimates (the builder owns the estimate because they know the effort).
- **Timeline flow:** technical proposes → project office reviews and negotiates → agreed.
  Store **both** the proposed and the agreed estimate. Neither side imposes; the tool
  should make the proposal-then-agreement step explicit.
- **QA** verifies. **Product Owner** signs off for production.

## Status workflow (per task and per process)
`Assigned → Pending → In Development → Ready for Testing → In QA →`
  - Bug → **back to In Development** (with QA feedback attached), OR
  - Passed → **QA Certified** → **PO Review** → **Ready for Production** → **Done**

Rules:
- Assigning a task is how a developer "joins" a project.
- Moving a task to **Ready for Testing** notifies the assigned QA.
- A rejected/bugged task returns to the developer carrying QA's feedback.
- A task cannot count as complete until **QA-certified**.
- A production item cannot ship until **PO-signed**.

## Completion / progress model (critical — this was the core requirement)
- Completion is **two-sided**: *developer-complete* and *QA-verified*. These are tracked
  separately, never merged into one "done."
- Nothing is 100% until QA-verified (and PO-signed for production items).
- Auto-roll-up progress: subtask → task → process → project.
- Partial credit is configurable. Default: dev-done-but-not-QA'd contributes ~50%.
- Everywhere progress is shown, distinguish **"developed"** from **"verified & validated."**
  Management must be able to see the *real* picture, not just developer claims.

## Git integration
- Webhook receives commit/push events.
- Log commit author, timestamp, message, and link it to the relevant task.
- Surface commit/push activity on the task and on a per-developer activity feed.
- Workflow expectation: developers commit only after a change is approved; the system just
  records the event.

## Dashboards & views
1. **Management dashboard** — per-project % complete, on-track vs behind, remaining work,
   and where a project is slipping.
2. **Developer view** — my tasks across my projects; scoped so a developer sees only
   projects assigned to them.
3. **Team-Lead cross-project view** — all people, all projects, with filters (status,
   project, ready-for-X) and a performance roll-up.
4. **Sprint board** — processes/tasks in the current sprint with their statuses.

## Visibility rules
- Developers see only what is assigned to them.
- Team lead / project office / director see across all projects.

## Task context / attached resources
- Attach reference documents and links to tasks and processes so the assignee has the
  context needed to execute without chasing people.

## Reusability
- Save a process together with its task-breakdown template and reuse it on new projects.

## Notifications
- Ready for Testing → notify assigned QA.
- Bug / rejection → notify the developer.
- QA Certified / PO Signed → notify the relevant parties.

## Cadence & reporting features (to match how the team works)
- Support a frequent deploy expectation (~every 2 days). Surface "last deployed / last
  pushed" so reviewers can see real movement rather than take dev claims on trust.
- Support a weekly ~30-minute per-builder walkthrough: schedule it, record notes and review
  outcomes against the process/task.
- Status-update / progress reports for meetings: on schedule? behind? by how much? Include a
  burndown-style remaining-work view.
- Keep a clear boundary between **internal (raw dev)** state and **client-facing/validated**
  state, so half-finished work is never exposed to a client. PO/business validates before
  anything goes client-facing.

## Explicitly out of scope for v1 (agreed in the meeting)
- Fine-grained per-subtask time logging by management (keep tracking at task level for now).
- A client-facing portal (build the internal delivery pipeline first).

## Product intent / non-functional notes
- Multi-project, multi-tenant-ready for eventual productization.
- Data-frugal; runs on the team's own infrastructure.
- Optimize the flow for: define project → define processes → assign → break down → estimate
  → build → test → certify → sign off → deploy, with progress always reflecting the
  two-sided (dev vs QA) truth.