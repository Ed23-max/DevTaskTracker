import { useCallback, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import type {
  ChangePasswordInput,
  NotificationPreferences,
  ProfileDto,
  UpdateProfileDto,
} from './types';

// --- Profile -----------------------------------------------------------------

export function useProfile() {
  const api = useApi();
  return useQuery({
    queryKey: ['my-profile'],
    queryFn: () => api.get<ProfileDto>('/account/my-profile'),
  });
}

export function useUpdateProfile() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdateProfileDto) =>
      api.put<ProfileDto>('/account/my-profile', dto),
    onSuccess: (data) => qc.setQueryData(['my-profile'], data),
  });
}

// --- Security ----------------------------------------------------------------

export function useChangePassword() {
  const api = useApi();
  return useMutation({
    mutationFn: (input: ChangePasswordInput) =>
      api.post('/account/my-profile/change-password', input),
  });
}

// --- Notification preferences (client-persisted) -----------------------------

const NOTIF_KEY = 'devtracker-notification-preferences';

export const defaultNotificationPreferences: NotificationPreferences = {
  emailMentions: true,
  emailAssignments: true,
  emailStatusChanges: false,
  emailDueDateReminders: true,
  inAppComments: true,
  inAppSprintEvents: true,
};

function loadNotificationPreferences(): NotificationPreferences {
  if (typeof window === 'undefined') return defaultNotificationPreferences;
  try {
    const raw = window.localStorage.getItem(NOTIF_KEY);
    if (!raw) return defaultNotificationPreferences;
    const parsed = JSON.parse(raw) as Partial<NotificationPreferences>;
    return { ...defaultNotificationPreferences, ...parsed };
  } catch {
    return defaultNotificationPreferences;
  }
}

/**
 * Real preference state persisted to localStorage. Returns the current object
 * plus a `set` that writes through and a `reset` to defaults.
 */
export function useNotificationPreferences() {
  const [prefs, setPrefs] = useState<NotificationPreferences>(loadNotificationPreferences);

  const persist = useCallback((next: NotificationPreferences) => {
    setPrefs(next);
    try {
      window.localStorage.setItem(NOTIF_KEY, JSON.stringify(next));
    } catch {
      /* storage unavailable — keep in-memory state */
    }
  }, []);

  const set = useCallback(
    (key: keyof NotificationPreferences, value: boolean) =>
      persist({ ...loadNotificationPreferences(), [key]: value }),
    [persist],
  );

  const reset = useCallback(() => persist(defaultNotificationPreferences), [persist]);

  return { prefs, set, reset };
}
