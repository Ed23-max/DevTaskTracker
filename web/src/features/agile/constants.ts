import type { BadgeProps } from '@/components/ui';
import {
  SprintStatus,
  WorkItemPriority,
  WorkItemStatus,
  WorkItemType,
} from './types';

/** Permission policy names gating mutating actions (ABP grantedPolicies map). */
export const POLICIES = {
  workItemMove: 'DevTracker.Hierarchy.WorkItems.Move',
  workItemEdit: 'DevTracker.Hierarchy.WorkItems.Update',
  sprintCreate: 'DevTracker.Agile.Sprints.Create',
  sprintEdit: 'DevTracker.Agile.Sprints.Update',
  sprintManage: 'DevTracker.Agile.Sprints.Update',
  roadmapCreate: 'DevTracker.Agile.Roadmaps.Manage',
} as const;

/** Ordered columns rendered by the board (all WorkItemStatus values). */
export const STATUS_COLUMNS: { status: WorkItemStatus; label: string }[] = [
  { status: WorkItemStatus.Backlog, label: 'Backlog' },
  { status: WorkItemStatus.Todo, label: 'To Do' },
  { status: WorkItemStatus.InProgress, label: 'In Progress' },
  { status: WorkItemStatus.Review, label: 'Review' },
  { status: WorkItemStatus.Testing, label: 'Testing' },
  { status: WorkItemStatus.Done, label: 'Done' },
  { status: WorkItemStatus.Released, label: 'Released' },
];

export const STATUS_LABELS: Record<WorkItemStatus, string> = {
  [WorkItemStatus.Backlog]: 'Backlog',
  [WorkItemStatus.Todo]: 'To Do',
  [WorkItemStatus.InProgress]: 'In Progress',
  [WorkItemStatus.Review]: 'Review',
  [WorkItemStatus.Testing]: 'Testing',
  [WorkItemStatus.Done]: 'Done',
  [WorkItemStatus.Released]: 'Released',
};

export const TYPE_LABELS: Record<WorkItemType, string> = {
  [WorkItemType.Epic]: 'Epic',
  [WorkItemType.Feature]: 'Feature',
  [WorkItemType.Task]: 'Task',
  [WorkItemType.Subtask]: 'Subtask',
  [WorkItemType.Bug]: 'Bug',
  [WorkItemType.Story]: 'Story',
  [WorkItemType.Spike]: 'Spike',
  [WorkItemType.Chore]: 'Chore',
  [WorkItemType.Improvement]: 'Improvement',
};

export const TYPE_BADGE_VARIANT: Record<WorkItemType, BadgeProps['variant']> = {
  [WorkItemType.Epic]: 'primary',
  [WorkItemType.Feature]: 'primary',
  [WorkItemType.Task]: 'default',
  [WorkItemType.Subtask]: 'default',
  [WorkItemType.Bug]: 'danger',
  [WorkItemType.Story]: 'success',
  [WorkItemType.Spike]: 'warning',
  [WorkItemType.Chore]: 'default',
  [WorkItemType.Improvement]: 'success',
};

export const PRIORITY_LABELS: Record<WorkItemPriority, string> = {
  [WorkItemPriority.Lowest]: 'Lowest',
  [WorkItemPriority.Low]: 'Low',
  [WorkItemPriority.Medium]: 'Medium',
  [WorkItemPriority.High]: 'High',
  [WorkItemPriority.Highest]: 'Highest',
  [WorkItemPriority.Critical]: 'Critical',
};

export const PRIORITY_BADGE_VARIANT: Record<
  WorkItemPriority,
  BadgeProps['variant']
> = {
  [WorkItemPriority.Lowest]: 'outline',
  [WorkItemPriority.Low]: 'outline',
  [WorkItemPriority.Medium]: 'default',
  [WorkItemPriority.High]: 'warning',
  [WorkItemPriority.Highest]: 'warning',
  [WorkItemPriority.Critical]: 'danger',
};

export const SPRINT_STATUS_LABELS: Record<SprintStatus, string> = {
  [SprintStatus.Planned]: 'Planned',
  [SprintStatus.Active]: 'Active',
  [SprintStatus.Completed]: 'Completed',
};

export const SPRINT_STATUS_VARIANT: Record<SprintStatus, BadgeProps['variant']> =
  {
    [SprintStatus.Planned]: 'outline',
    [SprintStatus.Active]: 'success',
    [SprintStatus.Completed]: 'default',
  };

export function typeLabel(t: WorkItemType): string {
  return TYPE_LABELS[t] ?? `Type ${t}`;
}

export function priorityLabel(p: WorkItemPriority): string {
  return PRIORITY_LABELS[p] ?? `P${p}`;
}
