import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import type { PagedResult } from './types';

interface MemberProfileLite {
  userId: string;
  headline: string | null;
}

/**
 * Best-effort map of userId -> display headline, sourced from member profiles.
 * Failures are swallowed (the lookup is purely decorative), so standup and
 * report views degrade gracefully to raw identifiers when profiles are hidden.
 */
export function useMemberLookup() {
  const api = useApi();
  const query = useQuery({
    queryKey: ['member-profiles', 'lookup'],
    queryFn: () =>
      api.get<PagedResult<MemberProfileLite>>('/app/member-profile', {
        params: { MaxResultCount: 200 },
      }),
    select: (data) => {
      const map: Record<string, string> = {};
      for (const p of data.items) {
        if (p.headline) map[p.userId] = p.headline;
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
