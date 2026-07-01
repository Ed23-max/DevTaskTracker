/**
 * Types for the four delivery views (Priority 12). These consume live,
 * server-scoped, rolled-up data and always keep the two-sided completion
 * truth (Developed vs Verified & Validated) distinct.
 */

/** ABP paged list envelope. */
export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

/** Subset of Hierarchy.ProjectDto consumed by delivery views. */
export interface DeliveryProjectDto {
  id: string;
  title: string | null;
  key: string | null;
  color: string | null;
  status: number;
  ownerId: string | null;
  startDate: string | null;
  dueDate: string | null;
  completedDate: string | null;
}

/**
 * Subset of Hierarchy.WorkItemDto consumed by delivery views. The two-sided
 * completion flags (developerComplete / qaVerified / poSignedOff) drive every
 * Developed-vs-Verified split; they may be absent on older payloads, in which
 * case status is used as the fallback (see deliveryMath).
 */
export interface DeliveryWorkItemDto {
  id: string;
  title: string | null;
  projectId: string;
  type: number;
  status: number;
  priority: number;
  storyPoints: number | null;
  remainingEstimateMinutes: number | null;
  dueDate: string | null;
  assigneeId: string | null;
  sprintId: string | null;
  developerComplete?: boolean | null;
  qaVerified?: boolean | null;
  poSignedOff?: boolean | null;
}

/** SprintStatus: Planned=0, Active=1, Completed=2. */
export interface DeliverySprintDto {
  id: string;
  projectId: string;
  title: string | null;
  goal: string | null;
  startDate: string | null;
  endDate: string | null;
  status: number;
}

/** Schedule position derived from timeline vs. verified progress / burndown. */
export type ScheduleState = 'onTrack' | 'behind' | 'ahead' | 'unknown';

export interface ScheduleVariance {
  state: ScheduleState;
  /** Actual verified % minus expected % at "now". Negative = behind. */
  variancePercent: number;
  /** Signed days: negative = behind by |n| days, positive = ahead. */
  varianceDays: number;
  /** How the number was derived, for the tooltip/label. */
  basis: 'timeline' | 'burndown' | 'none';
  /** Count of incomplete items already past their due date (slipping work). */
  slippingCount: number;
}

/** Fully-derived per-project delivery roll-up. */
export interface ProjectRollup {
  project: DeliveryProjectDto;
  totalCount: number;
  developedCount: number;
  verifiedCount: number;
  /** % of items the developer has marked complete. */
  percentDeveloped: number;
  /** % of items QA has verified & validated. Nothing is 100% until verified. */
  percentVerified: number;
  /** Remaining (not-yet-verified) items and their estimated minutes. */
  remainingCount: number;
  remainingMinutes: number;
  variance: ScheduleVariance;
  /** Incomplete items dragging the schedule (overdue, most-overdue first). */
  slipping: DeliveryWorkItemDto[];
  /** Whether the server supplied the developed/verified split directly. */
  serverProvidedSplit: boolean;
}
