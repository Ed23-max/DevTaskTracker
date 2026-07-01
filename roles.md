You are a senior enterprise software architect specializing in ASP.NET Core (.NET 9), ABP Framework, Identity, and enterprise Role-Based Access Control (RBAC).
Design and implement a production-grade RBAC system for a modern Developer Project Management Platform.
Use ABP Framework Identity and Permission Management.
Do not use hardcoded role checks. Every permission must be configurable.
Core Principles
Implement RBAC using:
Roles
Permissions
Permission Groups
Resource-level authorization
Claims
Policies
A user may belong to multiple roles.
Permissions should always override simple role names.
Roles
Create the following default roles.
Executive
Purpose:
Company-wide visibility.
Permissions:
View every workspace
View every project
View dashboards
View reports
View analytics
View standups
View releases
View roadmaps
View financial reports (future)
Cannot modify development work unless granted additional permissions
Administrator
Full system access.
Permissions:
Everything
Can:
Manage users
Manage roles
Manage permissions
Manage projects
Configure system settings
Configure workflows
Manage integrations
Product Owner
Permissions:
Create projects
Create processes
Create modules
Create epics
Create features
Create tasks
Prioritize backlog
Plan sprints
Assign work
View all standups
Approve completed work
View reports
View dashboards
Cannot:
Modify system settings
Manage users globally
Project Manager
Permissions:
Manage assigned projects
Assign developers
Create sprints
Manage milestones
Update project status
Generate reports
View workload
Manage risks
Tech Lead
Permissions:
Create technical tasks
Review pull requests
Approve development work
Review standups
Assign technical work
Move tasks into Review
View team metrics
Developer
Permissions:
View assigned projects
Create tasks
Update tasks
Move tasks through workflow
Submit standups
Log time
Upload attachments
Comment
Link pull requests
Create bugs
Cannot:
Approve releases
Manage permissions
Create projects unless granted
QA Engineer
Permissions:
View testing tasks
Create bugs
Execute test cases
Approve testing
Move issues from Testing to Done
Reject failed work
UI/UX Designer
Permissions:
Create designs
Upload mockups
Comment
Manage design tasks
Review UI work
Business Analyst
Permissions:
Create requirements
Create documentation
Create user stories
Create acceptance criteria
Support Engineer
Permissions:
Create support tickets
View customer issues
Escalate bugs
Client
Permissions:
View assigned projects
View approved tasks
Comment
Upload files
Cannot:
View internal discussions
View standups
View developer metrics
Guest
Permissions:
Very limited.
Read-only access to explicitly shared resources.
Permission Groups
Create permission groups for:
Projects
Processes
Modules
Epics
Features
Tasks
Subtasks
Backlog
Sprint
Roadmap
Standups
Documentation
Wiki
Reports
Dashboards
Analytics
Users
Teams
Roles
Permissions
Notifications
Files
Comments
Activity Logs
Integrations
Settings
Releases
Versions
Milestones
CRUD Permissions
Every resource should support:
Create
Read
Update
Delete
Assign
Approve
Reject
Archive
Restore
Export
Import
Manage Permissions
Standup Rules
Only:
Developer
Tech Lead
Project Manager
may submit standups.
Product Owner
Executive
Administrator
may only view standups unless explicitly granted permission.
Workflow Permissions
Tasks move through:
Backlog
Todo
In Progress
Review
Testing
Done
Released
Control movement using permissions.
Example:
Developer
Todo → In Progress
In Progress → Review
Tech Lead
Review → Testing
QA
Testing → Done
Product Owner
Done → Released
Project Scope
Permissions should support:
Entire Company
Workspace
Project
Process
Module
Task
Individual Resource
Example:
A Tech Lead may manage only Project A.
Another Tech Lead manages Project B.
Custom Permissions
Administrators should be able to:
Create new permissions
Create custom roles
Assign permissions
Override defaults
Disable permissions
Clone roles
Audit
Log:
Permission changes
Role changes
User assignments
Denied access
Authentication events
Approvals
Workflow transitions
Security
Use:
ABP Authorization
Policies
Permission Definitions
Claims
JWT
Refresh Tokens
Resource Authorization
Never rely solely on UI restrictions.
Always validate permissions server-side.
Future Expansion
The RBAC architecture must support adding future roles without modifying existing code.
New permissions should be registerable through ABP PermissionDefinitionProvider.
Design for scalability and maintainability.