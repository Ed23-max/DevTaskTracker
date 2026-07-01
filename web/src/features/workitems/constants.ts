import {
  WorkItemPriority,
  WorkItemSeverity,
  WorkItemStatus,
  WorkItemType,
  WorkItemLinkType,
} from './types';

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'outline';

export const STATUS_LABELS: Record<WorkItemStatus, string> = {
  [WorkItemStatus.Backlog]: 'Backlog',
  [WorkItemStatus.Todo]: 'To Do',
  [WorkItemStatus.InProgress]: 'In Progress',
  [WorkItemStatus.Review]: 'Review',
  [WorkItemStatus.Testing]: 'Testing',
  [WorkItemStatus.Done]: 'Done',
  [WorkItemStatus.Released]: 'Released',
};

export const STATUS_VARIANTS: Record<WorkItemStatus, BadgeVariant> = {
  [WorkItemStatus.Backlog]: 'default',
  [WorkItemStatus.Todo]: 'outline',
  [WorkItemStatus.InProgress]: 'primary',
  [WorkItemStatus.Review]: 'warning',
  [WorkItemStatus.Testing]: 'warning',
  [WorkItemStatus.Done]: 'success',
  [WorkItemStatus.Released]: 'success',
};

export const STATUS_OPTIONS: WorkItemStatus[] = [
  WorkItemStatus.Backlog,
  WorkItemStatus.Todo,
  WorkItemStatus.InProgress,
  WorkItemStatus.Review,
  WorkItemStatus.Testing,
  WorkItemStatus.Done,
  WorkItemStatus.Released,
];

export const TYPE_LABELS: Record<WorkItemType, string> = {
  [WorkItemType.Epic]: 'Epic',
  [WorkItemType.Feature]: 'Feature',
  [WorkItemType.Task]: 'Task',
  [WorkItemType.Subtask]: 'Subtask',
  [WorkItemType.Bug]: 'Bug',
  [WorkItemType.ChangeRequest]: 'Change Request',
  [WorkItemType.TechnicalDebt]: 'Tech Debt',
  [WorkItemType.Spike]: 'Spike',
  [WorkItemType.Documentation]: 'Documentation',
};

export const TYPE_VARIANTS: Record<WorkItemType, BadgeVariant> = {
  [WorkItemType.Epic]: 'primary',
  [WorkItemType.Feature]: 'primary',
  [WorkItemType.Task]: 'outline',
  [WorkItemType.Subtask]: 'outline',
  [WorkItemType.Bug]: 'danger',
  [WorkItemType.ChangeRequest]: 'warning',
  [WorkItemType.TechnicalDebt]: 'warning',
  [WorkItemType.Spike]: 'default',
  [WorkItemType.Documentation]: 'default',
};

export const TYPE_OPTIONS: WorkItemType[] = [
  WorkItemType.Epic,
  WorkItemType.Feature,
  WorkItemType.Task,
  WorkItemType.Subtask,
  WorkItemType.Bug,
  WorkItemType.ChangeRequest,
  WorkItemType.TechnicalDebt,
  WorkItemType.Spike,
  WorkItemType.Documentation,
];

export const PRIORITY_LABELS: Record<WorkItemPriority, string> = {
  [WorkItemPriority.Lowest]: 'Lowest',
  [WorkItemPriority.Low]: 'Low',
  [WorkItemPriority.Medium]: 'Medium',
  [WorkItemPriority.High]: 'High',
  [WorkItemPriority.Highest]: 'Highest',
  [WorkItemPriority.Critical]: 'Critical',
};

export const PRIORITY_VARIANTS: Record<WorkItemPriority, BadgeVariant> = {
  [WorkItemPriority.Lowest]: 'default',
  [WorkItemPriority.Low]: 'default',
  [WorkItemPriority.Medium]: 'outline',
  [WorkItemPriority.High]: 'warning',
  [WorkItemPriority.Highest]: 'warning',
  [WorkItemPriority.Critical]: 'danger',
};

export const PRIORITY_OPTIONS: WorkItemPriority[] = [
  WorkItemPriority.Lowest,
  WorkItemPriority.Low,
  WorkItemPriority.Medium,
  WorkItemPriority.High,
  WorkItemPriority.Highest,
  WorkItemPriority.Critical,
];

export const SEVERITY_LABELS: Record<WorkItemSeverity, string> = {
  [WorkItemSeverity.None]: 'None',
  [WorkItemSeverity.Trivial]: 'Trivial',
  [WorkItemSeverity.Minor]: 'Minor',
  [WorkItemSeverity.Major]: 'Major',
  [WorkItemSeverity.Critical]: 'Critical',
  [WorkItemSeverity.Blocker]: 'Blocker',
};

export const SEVERITY_OPTIONS: WorkItemSeverity[] = [
  WorkItemSeverity.None,
  WorkItemSeverity.Trivial,
  WorkItemSeverity.Minor,
  WorkItemSeverity.Major,
  WorkItemSeverity.Critical,
  WorkItemSeverity.Blocker,
];

export const LINK_TYPE_LABELS: Record<WorkItemLinkType, string> = {
  [WorkItemLinkType.RelatesTo]: 'Relates to',
  [WorkItemLinkType.Blocks]: 'Blocks',
  [WorkItemLinkType.BlockedBy]: 'Blocked by',
  [WorkItemLinkType.Duplicates]: 'Duplicates',
  [WorkItemLinkType.DuplicatedBy]: 'Duplicated by',
  [WorkItemLinkType.ClonedFrom]: 'Cloned from',
  [WorkItemLinkType.ClonedTo]: 'Cloned to',
  [WorkItemLinkType.ParentOf]: 'Parent of',
  [WorkItemLinkType.ChildOf]: 'Child of',
};

export const LINK_TYPE_OPTIONS: WorkItemLinkType[] = [
  WorkItemLinkType.RelatesTo,
  WorkItemLinkType.Blocks,
  WorkItemLinkType.BlockedBy,
  WorkItemLinkType.Duplicates,
  WorkItemLinkType.DuplicatedBy,
  WorkItemLinkType.ClonedFrom,
  WorkItemLinkType.ClonedTo,
  WorkItemLinkType.ParentOf,
  WorkItemLinkType.ChildOf,
];

/** Convert minutes into a compact "1h 30m" label. */
export function formatMinutes(mins: number | null | undefined): string {
  if (mins == null || mins <= 0) return '—';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h && m) return `${h}h ${m}m`;
  if (h) return `${h}h`;
  return `${m}m`;
}
