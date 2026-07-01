/** Types for the Notification Center (Engagement.Notifications). */

/** ABP paged list envelope. */
export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

/** NotificationType: Mention=0,Assignment=1,StatusChange=2,SprintEvent=3,DueDateReminder=4,Comment=5,System=6. */
export enum NotificationType {
  Mention = 0,
  Assignment = 1,
  StatusChange = 2,
  SprintEvent = 3,
  DueDateReminder = 4,
  Comment = 5,
  System = 6,
}

/** DevTracker.Engagement.Notifications.NotificationDto */
export interface NotificationDto {
  id: string;
  creationTime: string;
  creatorId: string | null;
  userId: string;
  title: string | null;
  text: string | null;
  type: number;
  isRead: boolean;
  link: string | null;
}

export const NOTIFICATION_TYPE_LABELS: Record<number, string> = {
  [NotificationType.Mention]: 'Mention',
  [NotificationType.Assignment]: 'Assignment',
  [NotificationType.StatusChange]: 'Status change',
  [NotificationType.SprintEvent]: 'Sprint event',
  [NotificationType.DueDateReminder]: 'Due date reminder',
  [NotificationType.Comment]: 'Comment',
  [NotificationType.System]: 'System',
};

export function notificationTypeLabel(type: number): string {
  return NOTIFICATION_TYPE_LABELS[type] ?? 'Notification';
}

/** Ordered categories used by the notifications history page. */
export const NOTIFICATION_TYPE_ORDER: NotificationType[] = [
  NotificationType.Mention,
  NotificationType.Assignment,
  NotificationType.StatusChange,
  NotificationType.SprintEvent,
  NotificationType.DueDateReminder,
  NotificationType.Comment,
  NotificationType.System,
];
