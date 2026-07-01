/** Work item + collaboration domain types, mirrored from web/swagger.json. */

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
  ChangeRequest = 5,
  TechnicalDebt = 6,
  Spike = 7,
  Documentation = 8,
}

export enum WorkItemPriority {
  Lowest = 0,
  Low = 1,
  Medium = 2,
  High = 3,
  Highest = 4,
  Critical = 5,
}

export enum WorkItemSeverity {
  None = 0,
  Trivial = 1,
  Minor = 2,
  Major = 3,
  Critical = 4,
  Blocker = 5,
}

export enum WorkItemLinkType {
  RelatedTo = 0,
  Blocks = 1,
  BlockedBy = 2,
  DependsOn = 3,
  DependencyOf = 4,
  Duplicates = 5,
  DuplicatedBy = 6,
  ParentOf = 7,
  ChildOf = 8,
}

interface AuditedEntity {
  id: string;
  creationTime: string;
  creatorId: string | null;
  lastModificationTime: string | null;
  lastModifierId: string | null;
}

export interface WorkItemDto extends AuditedEntity {
  title: string | null;
  description: string | null;
  acceptanceCriteria: string | null;
  ownerId: string | null;
  projectId: string;
  moduleId: string;
  parentWorkItemId: string | null;
  type: WorkItemType;
  status: WorkItemStatus;
  priority: WorkItemPriority;
  severity: WorkItemSeverity;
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

  // --- Estimate negotiation (proposed → agreed) ------------------------------
  proposedEstimateMinutes: number | null;
  proposedBy: string | null;
  proposedAt: string | null;
  agreedEstimateMinutes: number | null;
  agreedBy: string | null;
  agreedAt: string | null;

  // --- Two-sided completion --------------------------------------------------
  developerComplete: boolean;
  developerCompletedAt: string | null;
  developerCompletedBy: string | null;
  qaVerified: boolean;
  qaVerifiedAt: string | null;
  qaVerifiedBy: string | null;
  poSignedOff: boolean;
  poSignedOffAt: string | null;
  poSignedOffBy: string | null;

  // --- Client visibility / cadence -------------------------------------------
  clientVisible: boolean;
  lastPushedAt: string | null;
}

/** A QA rejection / bug-bounce note attached to a work item. */
export interface QaFeedbackDto {
  id: string;
  workItemId: string;
  authorId: string | null;
  text: string | null;
  resolved: boolean;
  creationTime: string;
}

export interface CreateUpdateWorkItemDto {
  projectId: string;
  moduleId: string;
  parentWorkItemId?: string | null;
  title: string;
  description?: string | null;
  acceptanceCriteria?: string | null;
  ownerId?: string | null;
  type: WorkItemType;
  status: WorkItemStatus;
  priority: WorkItemPriority;
  severity: WorkItemSeverity;
  storyPoints?: number | null;
  originalEstimateMinutes?: number | null;
  remainingEstimateMinutes?: number | null;
  timeSpentMinutes?: number | null;
  startDate?: string | null;
  dueDate?: string | null;
  assigneeId?: string | null;
  order: number;
  externalCode?: string | null;
}

export interface CommentDto extends AuditedEntity {
  entityType: string | null;
  entityId: string;
  text: string | null;
  parentCommentId: string | null;
  ownerId: string | null;
}

export interface CreateUpdateCommentDto {
  entityType: string;
  entityId: string;
  text: string;
  parentCommentId?: string | null;
  mentionedUserIds?: string[] | null;
}

export interface ChecklistItemDto {
  id: string;
  checklistId: string;
  text: string | null;
  isDone: boolean;
  order: number;
}

export interface ChecklistDto extends AuditedEntity {
  workItemId: string;
  title: string | null;
  items: ChecklistItemDto[] | null;
}

export interface AttachmentDto extends AuditedEntity {
  entityType: string | null;
  entityId: string;
  fileName: string | null;
  contentType: string | null;
  sizeBytes: number;
  ownerId: string | null;
}

export interface AttachmentDownloadDto {
  id: string;
  fileName: string | null;
  contentType: string | null;
  sizeBytes: number;
  content: string | null;
}

export interface WorkItemLinkDto extends AuditedEntity {
  sourceWorkItemId: string;
  targetWorkItemId: string;
  type: WorkItemLinkType;
}

export interface TimeLogDto extends AuditedEntity {
  workItemId: string;
  userId: string;
  minutes: number;
  workedOn: string;
  notes: string | null;
}

export interface ActivityLogDto {
  id: string;
  entityType: string | null;
  entityId: string;
  userId: string | null;
  action: string | null;
  dataJson: string | null;
  timestamp: string;
}

export interface CreateActivityLogDto {
  entityType: string;
  entityId: string;
  userId?: string | null;
  action: string;
  dataJson?: string | null;
}

export interface LabelDto {
  id: string;
  creationTime: string;
  creatorId: string | null;
  projectId: string;
  name: string | null;
  color: string | null;
}

export interface CreateUpdateLabelDto {
  projectId: string;
  name: string;
  color: string;
}

export interface AssignWorkItemLabelDto {
  workItemId: string;
  labelId: string;
}

export interface WatcherDto {
  id: string;
  creationTime: string;
  entityType: string | null;
  entityId: string;
  userId: string;
}

export interface CreateUpdateWatcherDto {
  entityType: string;
  entityId: string;
  userId: string;
}
