/** Shared types for the Engagement feature area (standups + reports). */

/** ABP paged list envelope. */
export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

/** Subset of Hierarchy.ProjectDto we consume for the project selector. */
export interface ProjectDto {
  id: string;
  title: string | null;
  key: string | null;
  color: string | null;
  status: number;
}

// --- Standups ---------------------------------------------------------------

export interface StandupDto {
  id: string;
  creationTime: string;
  creatorId: string | null;
  projectId: string;
  userId: string;
  date: string;
  yesterday: string | null;
  today: string | null;
  blockers: string | null;
}

export interface SubmitStandupDto {
  projectId: string;
  yesterday: string;
  today: string;
  blockers?: string | null;
}

// --- Reports ----------------------------------------------------------------

export interface StatusCountDto {
  status: number;
  count: number;
}

export interface ProjectProgressDto {
  projectId: string;
  totalCount: number;
  doneCount: number;
  percentDone: number;
  statusCounts: StatusCountDto[] | null;
}

export interface WorkloadItemDto {
  assigneeId: string | null;
  openCount: number;
  openStoryPoints: number;
}

export interface WorkloadDto {
  projectId: string;
  items: WorkloadItemDto[] | null;
}

export interface OverdueItemDto {
  workItemId: string;
  projectId: string;
  assigneeId: string | null;
  status: number;
  priority: number;
  dueDate: string;
  daysOverdue: number;
}

export interface BlockedItemsDto {
  projectId: string;
  blockedCount: number;
}

export interface StatusBreakdownDto {
  projectId: string;
  totalCount: number;
  statusCounts: StatusCountDto[] | null;
}

// --- Dashboard --------------------------------------------------------------

/** DevTracker.Engagement.Dashboards.ProjectDashboardDto */
export interface ProjectDashboardDto {
  projectId: string;
  totalCount: number;
  doneCount: number;
  percentDone: number;
  overdueCount: number;
  blockedCount: number;
  statusCounts: StatusCountDto[] | null;
  workload: WorkloadItemDto[] | null;
}

/** DevTracker.Collaboration.Activities.ActivityLogDto */
export interface ActivityLogDto {
  id: string;
  entityType: string | null;
  entityId: string | null;
  userId: string | null;
  action: string | null;
  dataJson: string | null;
  timestamp: string;
}

/** Subset of Hierarchy.WorkItemDto consumed by dashboard widgets. */
export interface WorkItemSummaryDto {
  id: string;
  title: string | null;
  projectId: string;
  status: number;
  priority: number;
  type: number;
  dueDate: string | null;
  assigneeId: string | null;
}

/** Subset of Agile.Sprints.SprintDto consumed by the dashboard sprint widget. */
export interface SprintSummaryDto {
  id: string;
  projectId: string;
  title: string | null;
  goal: string | null;
  startDate: string | null;
  endDate: string | null;
  status: number;
  committedPoints: number;
}

// --- Enum label helpers -----------------------------------------------------

/** WorkItemStatus: Backlog=0,Todo=1,InProgress=2,Review=3,Testing=4,Done=5,Released=6. */
export const WORK_ITEM_STATUS_LABELS: Record<number, string> = {
  0: 'Backlog',
  1: 'To Do',
  2: 'In Progress',
  3: 'In Review',
  4: 'Testing',
  5: 'Done',
  6: 'Released',
};

/** WorkItemPriority: Lowest=0,Low=1,Medium=2,High=3,Highest=4,Critical=5. */
export const WORK_ITEM_PRIORITY_LABELS: Record<number, string> = {
  0: 'Lowest',
  1: 'Low',
  2: 'Medium',
  3: 'High',
  4: 'Highest',
  5: 'Critical',
};

/** WorkItemType: Epic=0,Feature=1,Task=2,Subtask=3,Bug=4,ChangeRequest=5,TechnicalDebt=6,Spike=7,Documentation=8. */
export const WORK_ITEM_TYPE_LABELS: Record<number, string> = {
  0: 'Epic',
  1: 'Feature',
  2: 'Task',
  3: 'Subtask',
  4: 'Bug',
  5: 'Change Request',
  6: 'Technical Debt',
  7: 'Spike',
  8: 'Documentation',
};

/** SprintStatus: Planned=0,Active=1,Completed=2. */
export const SPRINT_STATUS_LABELS: Record<number, string> = {
  0: 'Planned',
  1: 'Active',
  2: 'Completed',
};

export function workItemStatusLabel(status: number): string {
  return WORK_ITEM_STATUS_LABELS[status] ?? `Status ${status}`;
}

export function workItemPriorityLabel(priority: number): string {
  return WORK_ITEM_PRIORITY_LABELS[priority] ?? `P${priority}`;
}

export function workItemTypeLabel(type: number): string {
  return WORK_ITEM_TYPE_LABELS[type] ?? `Type ${type}`;
}

export function sprintStatusLabel(status: number): string {
  return SPRINT_STATUS_LABELS[status] ?? `Status ${status}`;
}
