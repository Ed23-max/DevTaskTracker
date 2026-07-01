/** Shared DTO + enum types for the Agile feature area. Mirrors web/swagger.json. */

export enum WorkItemStatus {
  Backlog = 0,
  Todo = 1,
  InProgress = 2,
  Review = 3,
  Testing = 4,
  Done = 5,
  Released = 6,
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
  companyId: string;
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
