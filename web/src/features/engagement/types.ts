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

// --- Enum label helpers -----------------------------------------------------

/** WorkItemStatus: Backlog=0 .. Released=6. */
export const WORK_ITEM_STATUS_LABELS: Record<number, string> = {
  0: 'Backlog',
  1: 'To Do',
  2: 'In Progress',
  3: 'In Review',
  4: 'Done',
  5: 'Accepted',
  6: 'Released',
};

export const WORK_ITEM_PRIORITY_LABELS: Record<number, string> = {
  0: 'None',
  1: 'Low',
  2: 'Medium',
  3: 'High',
  4: 'Critical',
  5: 'Blocker',
};

export function workItemStatusLabel(status: number): string {
  return WORK_ITEM_STATUS_LABELS[status] ?? `Status ${status}`;
}

export function workItemPriorityLabel(priority: number): string {
  return WORK_ITEM_PRIORITY_LABELS[priority] ?? `P${priority}`;
}
