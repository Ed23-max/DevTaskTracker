import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';

interface UserLite {
  id: string;
  userName: string | null;
  name: string | null;
  surname: string | null;
  email: string | null;
}

/**
 * Map of userId -> display name, sourced from the app user directory (every
 * authenticated user, not just those with a member profile). Falls back to a
 * short id only for ids the directory doesn't know. Used across dashboards,
 * standups, reports and the team-lead view so people show as names, not GUIDs.
 */
export function useMemberLookup() {
  const api = useApi();
  const query = useQuery({
    queryKey: ['user-directory', 'lookup'],
    queryFn: () =>
      api.get<{ items: UserLite[] }>('/app/user-directory', {
        params: { maxResultCount: 200 },
      }),
    select: (data) => {
      const map: Record<string, string> = {};
      for (const u of data.items ?? []) {
        const full = [u.name, u.surname].filter(Boolean).join(' ').trim();
        map[u.id] = full || u.userName || u.email || `${u.id.slice(0, 8)}…`;
      }
      return map;
    },
    retry: false,
    staleTime: 5 * 60_000,
  });

  const lookup = query.data ?? {};
  const nameFor = (userId: string | null | undefined): string => {
    if (!userId) return 'Unknown';
    return lookup[userId] ?? `${userId.slice(0, 8)}…`;
  };
  return { nameFor };
}
