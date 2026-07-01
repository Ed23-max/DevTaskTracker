import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Bell, CheckCheck } from 'lucide-react';
import { PageHeader } from '@/components/layout/PageHeader';
import {
  Button,
  Card,
  CardContent,
  EmptyState,
  Spinner,
} from '@/components/ui';
import { cn } from '@/lib/utils';
import { NotificationItem } from '@/features/notifications/NotificationItem';
import {
  useMarkAllRead,
  useMarkRead,
  useMyNotifications,
  useUnreadCount,
} from '@/features/notifications/hooks';
import {
  NOTIFICATION_TYPE_ORDER,
  notificationTypeLabel,
  type NotificationDto,
} from '@/features/notifications/types';

const PAGE_SIZE = 30;

type Filter = 'all' | 'unread' | number;

export function NotificationsPage() {
  const navigate = useNavigate();
  const [filter, setFilter] = useState<Filter>('all');
  const [page, setPage] = useState(0);

  const unread = useUnreadCount();
  const markRead = useMarkRead();
  const markAllRead = useMarkAllRead();

  const list = useMyNotifications({
    isRead: filter === 'unread' ? false : undefined,
    type: typeof filter === 'number' ? filter : undefined,
    skipCount: page * PAGE_SIZE,
    maxResultCount: PAGE_SIZE,
  });

  const items = list.data?.items ?? [];
  const total = list.data?.totalCount ?? 0;
  const unreadCount = unread.data ?? 0;

  const setF = (f: Filter) => {
    setFilter(f);
    setPage(0);
  };

  const activate = (n: NotificationDto) => {
    if (!n.isRead) markRead.mutate(n.id);
    if (n.link) {
      if (/^https?:\/\//i.test(n.link)) {
        window.open(n.link, '_blank', 'noopener,noreferrer');
      } else {
        navigate(n.link.startsWith('/') ? n.link : `/${n.link}`);
      }
    }
  };

  const tabs: { key: Filter; label: string }[] = [
    { key: 'all', label: 'All' },
    { key: 'unread', label: `Unread${unreadCount ? ` (${unreadCount})` : ''}` },
    ...NOTIFICATION_TYPE_ORDER.map((t) => ({
      key: t as Filter,
      label: notificationTypeLabel(t),
    })),
  ];

  return (
    <div>
      <PageHeader
        title="Notifications"
        description="Mentions, assignments, reminders, and system updates."
        actions={
          <Button
            variant="outline"
            size="sm"
            onClick={() => markAllRead.mutate()}
            isLoading={markAllRead.isPending}
            disabled={unreadCount === 0}
          >
            <CheckCheck className="h-4 w-4" /> Mark all read
          </Button>
        }
      />

      <div className="mb-4 flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={String(t.key)}
            onClick={() => setF(t.key)}
            className={cn(
              'rounded-full border px-3 py-1.5 text-sm font-medium transition-colors',
              filter === t.key
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border text-muted-foreground hover:bg-surface-hover hover:text-foreground',
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <Card>
        <CardContent className="p-2">
          {list.isLoading ? (
            <div className="flex items-center justify-center py-16 text-muted-foreground">
              <Spinner className="h-6 w-6" />
            </div>
          ) : list.isError ? (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <p className="text-sm text-danger">Could not load notifications.</p>
              <Button variant="outline" size="sm" onClick={() => list.refetch()}>
                Retry
              </Button>
            </div>
          ) : items.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="Nothing here"
              description="You have no notifications matching this filter."
              className="border-0 bg-transparent py-12"
            />
          ) : (
            <div className="space-y-0.5">
              {items.map((n) => (
                <NotificationItem key={n.id} notification={n} onActivate={activate} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {total > PAGE_SIZE && (
        <div className="mt-4 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Showing {page * PAGE_SIZE + 1}–{Math.min((page + 1) * PAGE_SIZE, total)} of {total}
          </p>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={(page + 1) * PAGE_SIZE >= total}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
