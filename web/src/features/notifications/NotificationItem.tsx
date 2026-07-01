import { formatDistanceToNow, parseISO } from 'date-fns';
import { AtSign, Bell, CalendarClock, GitPullRequest, MessageSquare, Timer, UserPlus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { NotificationType, notificationTypeLabel, type NotificationDto } from './types';

const TYPE_ICON: Record<number, typeof Bell> = {
  [NotificationType.Mention]: AtSign,
  [NotificationType.Assignment]: UserPlus,
  [NotificationType.StatusChange]: GitPullRequest,
  [NotificationType.SprintEvent]: Timer,
  [NotificationType.DueDateReminder]: CalendarClock,
  [NotificationType.Comment]: MessageSquare,
  [NotificationType.System]: Bell,
};

function timeAgo(value: string): string {
  try {
    return formatDistanceToNow(parseISO(value), { addSuffix: true });
  } catch {
    return '';
  }
}

/** A single notification row, reused by the bell dropdown and the history page. */
export function NotificationItem({
  notification,
  onActivate,
}: {
  notification: NotificationDto;
  onActivate: (n: NotificationDto) => void;
}) {
  const Icon = TYPE_ICON[notification.type] ?? Bell;
  return (
    <button
      type="button"
      onClick={() => onActivate(notification)}
      className={cn(
        'flex w-full items-start gap-3 rounded-lg px-3 py-2.5 text-left transition-colors hover:bg-surface-hover',
        !notification.isRead && 'bg-primary/5',
      )}
    >
      <span
        className={cn(
          'mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full',
          notification.isRead
            ? 'bg-muted text-muted-foreground'
            : 'bg-primary/10 text-primary',
        )}
      >
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span
            className={cn(
              'min-w-0 flex-1 truncate text-sm',
              notification.isRead
                ? 'font-medium text-foreground'
                : 'font-semibold text-foreground',
            )}
          >
            {notification.title || notificationTypeLabel(notification.type)}
          </span>
          {!notification.isRead && (
            <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />
          )}
        </span>
        {notification.text && (
          <span className="mt-0.5 block line-clamp-2 text-xs text-muted-foreground">
            {notification.text}
          </span>
        )}
        <span className="mt-1 flex items-center gap-2 text-[11px] text-muted-foreground">
          <span className="rounded-full bg-muted px-1.5 py-0.5">
            {notificationTypeLabel(notification.type)}
          </span>
          <span>{timeAgo(notification.creationTime)}</span>
        </span>
      </span>
    </button>
  );
}
