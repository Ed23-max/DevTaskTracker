import type { BadgeProps } from '@/components/ui';
import {
  GoalStatus,
  MilestoneStatus,
  ReleaseStatus,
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
  sprintDelete: 'DevTracker.Agile.Sprints.Delete',
  roadmapManage: 'DevTracker.Agile.Roadmaps.Manage',
  boardManage: 'DevTracker.Agile.Boards.Manage',
  milestoneCreate: 'DevTracker.Agile.Milestones.Create',
  milestoneUpdate: 'DevTracker.Agile.Milestones.Update',
  milestoneDelete: 'DevTracker.Agile.Milestones.Delete',
  releaseCreate: 'DevTracker.Agile.Releases.Create',
  releaseUpdate: 'DevTracker.Agile.Releases.Update',
  releaseDelete: 'DevTracker.Agile.Releases.Delete',
  releaseRelease: 'DevTracker.Agile.Releases.Release',
  releaseApprove: 'DevTracker.Agile.Releases.Approve',
  goalManage: 'DevTracker.Agile.Goals.Manage',
} as const;

/**
 * Per-target move policies. The backend resolves a specific
 * `WorkItems.MoveTo<Status>` policy for these targets; statuses without a
 * dedicated policy fall back to the general `WorkItems.Move` permission.
 */
export const MOVE_POLICY_BY_STATUS: Partial<Record<WorkItemStatus, string>> = {
  [WorkItemStatus.Pending]: 'DevTracker.Hierarchy.WorkItems.MoveToPending',
  [WorkItemStatus.InDevelopment]: 'DevTracker.Hierarchy.WorkItems.MoveToInDevelopment',
  [WorkItemStatus.ReadyForTesting]: 'DevTracker.Hierarchy.WorkItems.MoveToReadyForTesting',
  [WorkItemStatus.InQa]: 'DevTracker.Hierarchy.WorkItems.MoveToInQa',
  [WorkItemStatus.QaCertified]: 'DevTracker.Hierarchy.WorkItems.MoveToQaCertified',
  [WorkItemStatus.PoReview]: 'DevTracker.Hierarchy.WorkItems.MoveToPoReview',
  [WorkItemStatus.ReadyForProduction]: 'DevTracker.Hierarchy.WorkItems.MoveToReadyForProduction',
  [WorkItemStatus.Done]: 'DevTracker.Hierarchy.WorkItems.MoveToDone',
};

/** Ordered columns rendered by the board (all WorkItemStatus values). */
export const STATUS_COLUMNS: { status: WorkItemStatus; label: string }[] = [
  { status: WorkItemStatus.Assigned, label: 'Assigned' },
  { status: WorkItemStatus.Pending, label: 'Pending' },
  { status: WorkItemStatus.InDevelopment, label: 'In Development' },
  { status: WorkItemStatus.ReadyForTesting, label: 'Ready for Testing' },
  { status: WorkItemStatus.InQa, label: 'In QA' },
  { status: WorkItemStatus.QaCertified, label: 'QA Certified' },
  { status: WorkItemStatus.PoReview, label: 'PO Review' },
  { status: WorkItemStatus.ReadyForProduction, label: 'Ready for Production' },
  { status: WorkItemStatus.Done, label: 'Done' },
];

export const STATUS_LABELS: Record<WorkItemStatus, string> = {
  [WorkItemStatus.Assigned]: 'Assigned',
  [WorkItemStatus.Pending]: 'Pending',
  [WorkItemStatus.InDevelopment]: 'In Development',
  [WorkItemStatus.ReadyForTesting]: 'Ready for Testing',
  [WorkItemStatus.InQa]: 'In QA',
  [WorkItemStatus.QaCertified]: 'QA Certified',
  [WorkItemStatus.PoReview]: 'PO Review',
  [WorkItemStatus.ReadyForProduction]: 'Ready for Production',
  [WorkItemStatus.Done]: 'Done',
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

export const MILESTONE_STATUS_LABELS: Record<MilestoneStatus, string> = {
  [MilestoneStatus.Open]: 'Open',
  [MilestoneStatus.Reached]: 'Reached',
  [MilestoneStatus.Missed]: 'Missed',
};

export const MILESTONE_STATUS_VARIANT: Record<
  MilestoneStatus,
  BadgeProps['variant']
> = {
  [MilestoneStatus.Open]: 'outline',
  [MilestoneStatus.Reached]: 'success',
  [MilestoneStatus.Missed]: 'danger',
};

export const RELEASE_STATUS_LABELS: Record<ReleaseStatus, string> = {
  [ReleaseStatus.Planned]: 'Planned',
  [ReleaseStatus.InProgress]: 'In Progress',
  [ReleaseStatus.Released]: 'Released',
  [ReleaseStatus.Cancelled]: 'Cancelled',
};

export const RELEASE_STATUS_VARIANT: Record<
  ReleaseStatus,
  BadgeProps['variant']
> = {
  [ReleaseStatus.Planned]: 'outline',
  [ReleaseStatus.InProgress]: 'warning',
  [ReleaseStatus.Released]: 'success',
  [ReleaseStatus.Cancelled]: 'default',
};

export const GOAL_STATUS_LABELS: Record<GoalStatus, string> = {
  [GoalStatus.OnTrack]: 'On Track',
  [GoalStatus.AtRisk]: 'At Risk',
  [GoalStatus.OffTrack]: 'Off Track',
  [GoalStatus.Achieved]: 'Achieved',
};

export const GOAL_STATUS_VARIANT: Record<GoalStatus, BadgeProps['variant']> = {
  [GoalStatus.OnTrack]: 'success',
  [GoalStatus.AtRisk]: 'warning',
  [GoalStatus.OffTrack]: 'danger',
  [GoalStatus.Achieved]: 'primary',
};

export function typeLabel(t: WorkItemType): string {
  return TYPE_LABELS[t] ?? `Type ${t}`;
}

export function priorityLabel(p: WorkItemPriority): string {
  return PRIORITY_LABELS[p] ?? `P${p}`;
}
