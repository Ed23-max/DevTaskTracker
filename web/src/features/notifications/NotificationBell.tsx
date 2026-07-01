import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck, Loader2 } from 'lucide-react';
import { Dropdown } from '@/components/ui';
import { cn } from '@/lib/utils';
import { NotificationItem } from './NotificationItem';
import {
  useMarkAllRead,
  useMarkRead,
  useMyNotifications,
  useUnreadCount,
} from './hooks';
import type { NotificationDto } from './types';

/**
 * Topbar notification bell: live unread badge (polled every 30s) plus a dropdown
 * panel of recent notifications. Clicking a notification marks it read and
 * navigates to its link. Drop this in place of the decorative Topbar bell.
 */
export function NotificationBell() {
  const navigate = useNavigate();
  const unread = useUnreadCount();
  const list = useMyNotifications({ maxResultCount: 8 });
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();

  const count = unread.data ?? 0;
  const badge = count > 99 ? '99+' : String(count);
  const items = list.data?.items ?? [];

  const activate = (n: NotificationDto, close: () => void) => {
    if (!n.isRead) markRead.mutate(n.id);
    close();
    if (n.link) {
      // Support both in-app relative links and absolute URLs.
      if (/^https?:\/\//i.test(n.link)) {
        window.open(n.link, '_blank', 'noopener,noreferrer');
      } else {
        navigate(n.link.startsWith('/') ? n.link : `/${n.link}`);
      }
    }
  };

  return (
    <Dropdown
      className="w-[22rem] max-w-[calc(100vw-1.5rem)] !p-0"
      trigger={({ toggle }) => (
        <button
          onClick={toggle}
          className="relative rounded-md p-2 text-muted-foreground hover:bg-surface-hover hover:text-foreground"
          aria-label={count > 0 ? `Notifications, ${count} unread` : 'Notifications'}
        >
          <Bell className="h-5 w-5" />
          {count > 0 && (
            <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-semibold leading-none text-primary-foreground ring-2 ring-surface">
              {badge}
            </span>
          )}
        </button>
      )}
    >
      {({ close }) => (
        <div className="flex max-h-[70vh] flex-col">
          <div className="flex items-center justify-between border-b border-border px-4 py-3">
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold text-foreground">Notifications</span>
              {count > 0 && (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  {count} new
                </span>
              )}
            </div>
            <button
              type="button"
              onClick={() => markAllRead.mutate()}
              disabled={count === 0 || markAllRead.isPending}
              className="inline-flex items-center gap-1 text-xs font-medium text-primary transition-colors hover:underline disabled:cursor-not-allowed disabled:text-muted-foreground disabled:no-underline"
            >
              <CheckCheck className="h-3.5 w-3.5" /> Mark all read
            </button>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto scrollbar-thin p-1">
            {list.isLoading ? (
              <div className="flex items-center justify-center py-10 text-muted-foreground">
                <Loader2 className="h-5 w-5 animate-spin" />
              </div>
            ) : list.isError ? (
              <div className="flex flex-col items-center gap-2 py-10 text-center">
                <p className="text-sm text-danger">Could not load notifications.</p>
                <button
                  type="button"
                  onClick={() => list.refetch()}
                  className="text-xs font-medium text-primary hover:underline"
                >
                  Retry
                </button>
              </div>
            ) : items.length === 0 ? (
              <div className="flex flex-col items-center gap-2 px-4 py-10 text-center">
                <Bell className="h-6 w-6 text-muted-foreground" />
                <p className="text-sm font-medium text-foreground">You're all caught up</p>
                <p className="text-xs text-muted-foreground">
                  New mentions, assignments, and reminders will show up here.
                </p>
              </div>
            ) : (
              items.map((n) => (
                <NotificationItem
                  key={n.id}
                  notification={n}
                  onActivate={(item) => activate(item, close)}
                />
              ))
            )}
          </div>

          <div className={cn('border-t border-border p-2')}>
            <button
              type="button"
              onClick={() => {
                close();
                navigate('/notifications');
              }}
              className="w-full rounded-md px-3 py-2 text-center text-sm font-medium text-primary transition-colors hover:bg-surface-hover"
            >
              View all notifications
            </button>
          </div>
        </div>
      )}
    </Dropdown>
  );
}
