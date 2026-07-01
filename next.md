You are the Lead Software Architect and Principal Engineer responsible for taking this Developer Project Management Platform from its current state to a production-ready enterprise application.
Before making any changes, thoroughly analyze the entire codebase and the provided audit document.
Treat the audit document as the source of truth for the current state of the application.
Do not redesign the architecture.
Do not introduce unnecessary new features.
Your goal is to complete, integrate, polish, and stabilize what already exists.
Primary Objective
Transform this application into a fully functional Developer Project Management Platform suitable for real software development teams.
Every existing module should be fully usable from the UI through to the backend.
There must be no placeholder pages, dead buttons, incomplete workflows, missing navigation, permission mismatches, or disconnected backend services.
General Rules
Never replace working functionality.
Preserve existing architecture.
Use ABP Framework best practices.
Use Entity Framework Core.
Use Microsoft SQL Server.
Use React + TypeScript.
Every frontend feature must communicate with the existing backend.
Every backend module should have a complete frontend implementation.
No placeholder implementations.
No TODO comments.
No mock data.
Everything must function end-to-end.
Priority 1 – Complete Navigation Hierarchy
The application hierarchy must be fully navigable.
Implement:
Workspace
↓
Company
↓
Project
↓
Process
↓
Module
↓
Epic
↓
Feature
↓
Task
↓
Subtask
Users must be able to navigate naturally through every level.
Workspace cards must open Workspace Details.
Workspace Details must contain:
Companies
Projects
Members
Activity
Settings
Project Details must contain:
Overview
Processes
Modules
Work Items
Sprint
Backlog
Roadmap
Reports
Members
Files
Settings
Every page must support:
Create
Edit
Delete
Archive
Restore where applicable
Search
Pagination
Filtering
Sorting
Priority 2 – Complete Company Management
The Company backend already exists.
Build the complete frontend.
Implement:
Company List
Create Company
Edit Company
Delete Company
Assign Owner
Assign Members
Company Dashboard
Projects under Company
Workspace → Company relationship
Project creation must integrate naturally with Companies.
Priority 3 – Complete Project Lifecycle
Projects should support:
Overview
Processes
Modules
Work Items
Backlog
Sprint
Roadmap
Releases
Milestones
Goals
Reports
Members
Files
Activity
Settings
Nothing should require manually entering GUIDs.
Everything should use searchable selectors.
Priority 4 – Complete Process and Module Management
Processes and Modules currently lack complete CRUD.
Implement:
Create
Edit
Delete
Archive
Restore
Assign Owner
Move
Reorder
Search
Relationship visualization
Priority 5 – Complete Work Item Management
Every work item should support:
Type
Status
Priority
Assignee
Reporter
Description
Acceptance Criteria
Labels
Attachments
Comments
Checklist
Time Logs
Activity
Parent
Children
Dependencies
Blocking
Blocked By
Related Work Items
Duplicate
Story Points
Sprint
Epic
Module
Process
Version
Milestone
Release
Everything must be editable.
Everything must persist.
Everything must display correctly.
Priority 6 – Agile Functionality
Complete:
Backlog
Sprint Planning
Sprint Lifecycle
Kanban Board
List View
Roadmap
Velocity
Burndown
Capacity
Blocked Work
No placeholder charts.
Everything should consume real backend data.
Board columns must come from backend configuration instead of being hardcoded.
Priority 7 – Teams
Complete:
Departments
Teams
Members
Invitations
Project Memberships
Member Profiles
Skills
Roles
Workload
Invitation lifecycle must include:
Create
Email delivery
Accept
Reject
Revoke
Expiration
Permission validation
Project membership management must be fully implemented.
Priority 8 – Notifications
Replace decorative notification UI.
Implement:
Notification Center
Unread count
Mark Read
Mark All Read
Notification Categories
Assignment notifications
Mention notifications
Comment notifications
Status updates
Sprint events
Permission events
Notification history
Use the existing NotificationAppService.
Priority 9 – Dashboard
Replace all placeholder widgets.
Use DashboardAppService.
Implement:
My Tasks
Recent Activity
Assigned Work
Project Summary
Sprint Summary
Workload
Blocked Items
Upcoming Deadlines
Project Health
Charts must consume live backend data.
Priority 10 – Reports
Complete reporting.
Implement:
Project Progress
Sprint Progress
Developer Workload
Time Tracking
Blocked Tasks
Completed Tasks
Velocity
Burndown
Export
Filtering
Date Range
Project Filter
User Filter
Status Filter
Priority Filter
Correct all enum mapping issues identified in the audit.
Priority 11 – Permissions
Audit every page.
Audit every button.
Audit every API.
Ensure permission names exactly match backend definitions.
Remove every permission mismatch.
No frontend permission should reference a non-existent backend permission.
No backend permission should be unreachable.
All authorization must be enforced server-side.
Priority 12 – Workflow
Implement complete task workflow support.
Allow administrators to configure workflow stages.
Support transition rules.
Support approval stages.
Support required permissions for transitions.
Support transition history.
Priority 13 – Relationships
Support complete relationships between work items.
Parent
Child
Blocks
Blocked By
Related
Duplicate
Depends On
Visualize these relationships.
Priority 14 – Activity History
Every entity should have a complete timeline.
Track:
Created
Updated
Deleted
Assigned
Status Changes
Priority Changes
Comments
Attachments
Time Logs
Workflow Changes
Permission Changes
Priority 15 – Labels
Implement the existing backend.
Support:
Create
Edit
Delete
Color
Filtering
Multiple labels
Search
Priority 16 – Watchers
Implement:
Watch
Unwatch
Notification integration
Watcher list
Priority 17 – Releases
Complete:
Release CRUD
Release Planning
Assign Work Items
Release Notes
Release Status
Priority 18 – Milestones
Complete:
CRUD
Timeline
Progress
Associated Work
Priority 19 – Goals
Complete:
CRUD
Progress
Associated Projects
Associated Work
Priority 20 – Roadmaps
Complete:
Edit
Delete
Link Work Items
Timeline
Progress
Dependencies
Priority 21 – Settings
Replace placeholder settings.
Implement:
User Profile
Organization Settings
Workspace Settings
Project Settings
Notification Preferences
Theme
Security
API Tokens
Password
Sessions
Priority 22 – Validation
Audit every API.
Ensure:
No broken routes
No missing DTOs
No invalid bindings
No incorrect ABP routes
No incorrect query parameters
No incorrect permission checks
No broken optimistic updates
No hardcoded values
Final Acceptance Criteria
The project should feel like a mature enterprise development platform.
Every backend module must have a corresponding frontend.
Every page must be functional.
Every CRUD operation must work.
Every navigation path must work.
Every permission must work.
Every workflow must work.
Every chart must use live data.
Every relationship must be visualized.
Every feature already implemented on the backend must be exposed in the frontend.
There should be zero placeholder pages, zero dead-end navigation, zero decorative UI elements, zero mock data, and zero incomplete workflows.
Before considering the work complete, perform a full application audit against the original findings and verify that every critical, high, medium, and low severity issue has been resolved or explicitly documented if intentionally deferred.