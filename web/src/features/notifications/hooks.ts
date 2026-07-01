import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import type { NotificationDto, PagedResult } from './types';

const UNREAD_KEY = ['notifications', 'unread-count'];
const LIST_KEY = ['notifications', 'my-list'];

/** Live unread count, polled every 30s so the topbar badge stays current. */
export function useUnreadCount() {
  const api = useApi();
  return useQuery({
    queryKey: UNREAD_KEY,
    queryFn: () => api.get<number>('/app/notification/my-unread-count'),
    refetchInterval: 30_000,
    refetchOnWindowFocus: true,
    staleTime: 15_000,
  });
}

export interface NotificationListParams {
  isRead?: boolean;
  type?: number;
  skipCount?: number;
  maxResultCount?: number;
}

/** Paged list of the current user's notifications, newest first. */
export function useMyNotifications(params: NotificationListParams = {}) {
  const api = useApi();
  const { isRead, type, skipCount = 0, maxResultCount = 20 } = params;
  return useQuery({
    queryKey: [...LIST_KEY, { isRead, type, skipCount, maxResultCount }],
    queryFn: () =>
      api.get<PagedResult<NotificationDto>>('/app/notification/my-list', {
        params: {
          IsRead: isRead,
          Type: type,
          SkipCount: skipCount,
          MaxResultCount: maxResultCount,
          Sorting: 'creationTime desc',
        },
      }),
  });
}

/** Mark a single notification read and refresh count + lists. */
export function useMarkRead() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) =>
      api.post<void>(`/app/notification/${id}/mark-read`),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: UNREAD_KEY });
      qc.invalidateQueries({ queryKey: LIST_KEY });
    },
  });
}

/** Mark every notification read. */
export function useMarkAllRead() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: () => api.post<void>('/app/notification/mark-all-read'),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: UNREAD_KEY });
      qc.invalidateQueries({ queryKey: LIST_KEY });
    },
  });
}
