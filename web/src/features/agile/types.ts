/** Shared DTO + enum types for the Agile feature area. Mirrors web/swagger.json. */

export enum WorkItemStatus {
  Assigned = 0,
  Pending = 1,
  InDevelopment = 2,
  ReadyForTesting = 3,
  InQa = 4,
  QaCertified = 5,
  PoReview = 6,
  ReadyForProduction = 7,
  Done = 8,
}

export enum WorkItemType {
  Epic = 0,
  Feature = 1,
  Task = 2,
  Subtask = 3,
  Bug = 4,
  Story = 5,
  Spike = 6,
  Chore = 7,
  Improvement = 8,
}

export enum WorkItemPriority {
  Lowest = 0,
  Low = 1,
  Medium = 2,
  High = 3,
  Highest = 4,
  Critical = 5,
}

export enum SprintStatus {
  Planned = 0,
  Active = 1,
  Completed = 2,
}

export enum BoardType {
  Kanban = 0,
  Scrum = 1,
}

export enum MilestoneStatus {
  Open = 0,
  Reached = 1,
  Missed = 2,
}

export enum ReleaseStatus {
  Planned = 0,
  InProgress = 1,
  Released = 2,
  Cancelled = 3,
}

export enum GoalStatus {
  OnTrack = 0,
  AtRisk = 1,
  OffTrack = 2,
  Achieved = 3,
}

/** ABP paged result envelope. */
export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

export interface ProjectDto {
  id: string;
  title: string | null;
  description: string | null;
  ownerId: string | null;
  workspaceId: string;
  status: number;
  key: string | null;
  color: string | null;
  startDate: string | null;
  dueDate: string | null;
  completedDate: string | null;
}

export interface WorkItemDto {
  id: string;
  title: string | null;
  description: string | null;
  ownerId: string | null;
  projectId: string;
  moduleId: string;
  parentWorkItemId: string | null;
  type: WorkItemType;
  status: WorkItemStatus;
  priority: WorkItemPriority;
  severity: number;
  storyPoints: number | null;
  originalEstimateMinutes: number | null;
  remainingEstimateMinutes: number | null;
  timeSpentMinutes: number | null;
  startDate: string | null;
  dueDate: string | null;
  assigneeId: string | null;
  sprintId: string | null;
  releaseId: string | null;
  milestoneId: string | null;
  order: number;
  externalCode: string | null;
  // Two-sided completion (Phase 2) — read-only here for board/card display.
  developerComplete?: boolean;
  qaVerified?: boolean;
  poSignedOff?: boolean;
  clientVisible?: boolean;
  lastPushedAt?: string | null;
}

/** Body for POST/PUT /api/app/work-item. */
export interface CreateUpdateWorkItemDto {
  projectId: string;
  moduleId: string;
  parentWorkItemId?: string | null;
  title: string;
  description?: string | null;
  ownerId?: string | null;
  type: WorkItemType;
  status: WorkItemStatus;
  priority: WorkItemPriority;
  severity: number;
  storyPoints?: number | null;
  originalEstimateMinutes?: number | null;
  remainingEstimateMinutes?: number | null;
  timeSpentMinutes?: number | null;
  startDate?: string | null;
  dueDate?: string | null;
  assigneeId?: string | null;
  sprintId?: string | null;
  releaseId?: string | null;
  milestoneId?: string | null;
  order: number;
  externalCode?: string | null;
}

export interface SprintDto {
  id: string;
  projectId: string;
  title: string | null;
  description: string | null;
  ownerId: string | null;
  startDate: string | null;
  endDate: string | null;
  status: SprintStatus;
  goal: string | null;
  committedPoints: number | null;
  order: number;
}

export interface CreateUpdateSprintDto {
  projectId: string;
  title: string;
  description?: string | null;
  ownerId?: string | null;
  startDate?: string | null;
  endDate?: string | null;
  goal?: string | null;
  committedPoints?: number | null;
  order: number;
}

export interface BurndownPointDto {
  date: string;
  remainingPoints: number;
  idealPoints: number;
}

export interface VelocityPointDto {
  sprintId: string;
  sprintName: string | null;
  committedPoints: number;
  completedPoints: number;
}

export interface RoadmapItemDto {
  id: string;
  roadmapId: string;
  title: string | null;
  startDate: string;
  endDate: string;
  workItemId: string | null;
  lane: number;
}

export interface RoadmapDto {
  id: string;
  projectId: string;
  title: string | null;
  description: string | null;
  ownerId: string | null;
  items: RoadmapItemDto[] | null;
}

export interface CreateUpdateRoadmapItemDto {
  title: string;
  startDate: string;
  endDate: string;
  workItemId?: string | null;
  lane: number;
}

export interface CreateUpdateRoadmapDto {
  projectId: string;
  title: string;
  description?: string | null;
  ownerId?: string | null;
  items?: CreateUpdateRoadmapItemDto[] | null;
}

// ---- Boards ----------------------------------------------------------------

export interface BoardColumnDto {
  id: string;
  boardId: string;
  name: string | null;
  mappedStatus: WorkItemStatus;
  order: number;
  wipLimit: number;
}

export interface BoardDto {
  id: string;
  projectId: string;
  title: string | null;
  description: string | null;
  ownerId: string | null;
  type: BoardType;
  columns: BoardColumnDto[] | null;
}

export interface CreateUpdateBoardColumnDto {
  name: string;
  mappedStatus: WorkItemStatus;
  order: number;
  wipLimit: number;
}

export interface CreateUpdateBoardDto {
  projectId: string;
  title: string;
  description?: string | null;
  ownerId?: string | null;
  type: BoardType;
  columns: CreateUpdateBoardColumnDto[];
}

// ---- Milestones ------------------------------------------------------------

export interface MilestoneDto {
  id: string;
  projectId: string;
  title: string | null;
  description: string | null;
  ownerId: string | null;
  dueDate: string | null;
  status: MilestoneStatus;
}

export interface CreateUpdateMilestoneDto {
  projectId: string;
  title: string;
  description?: string | null;
  ownerId?: string | null;
  dueDate?: string | null;
  status: MilestoneStatus;
}

// ---- Releases --------------------------------------------------------------

export interface ReleaseDto {
  id: string;
  projectId: string;
  title: string | null;
  description: string | null;
  ownerId: string | null;
  version: string | null;
  status: ReleaseStatus;
  releaseDate: string | null;
  notes: string | null;
}

export interface CreateUpdateReleaseDto {
  projectId: string;
  title: string;
  description?: string | null;
  ownerId?: string | null;
  version: string;
  status: ReleaseStatus;
  releaseDate?: string | null;
  notes?: string | null;
}

// ---- Goals -----------------------------------------------------------------

export interface ObjectiveDto {
  id: string;
  goalId: string;
  title: string | null;
  progressPercent: number;
}

export interface GoalDto {
  id: string;
  projectId: string;
  title: string | null;
  description: string | null;
  ownerId: string | null;
  status: GoalStatus;
  targetDate: string | null;
  objectives: ObjectiveDto[] | null;
}

export interface CreateUpdateObjectiveDto {
  title: string;
  progressPercent: number;
}

export interface CreateUpdateGoalDto {
  projectId: string;
  title: string;
  description?: string | null;
  ownerId?: string | null;
  status: GoalStatus;
  targetDate?: string | null;
  objectives?: CreateUpdateObjectiveDto[] | null;
}
