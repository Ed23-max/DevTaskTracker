import { useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import type { PagedResult, UserLookup } from './types';

interface ListResult<T> {
  items: T[];
}

/**
 * Directory of assignable users, sourced from the identity user-lookup search.
 * Cached broadly since the roster changes rarely.
 */
export function useUsers(filter = '') {
  const api = useApi();
  return useQuery({
    queryKey: ['users', 'lookup', filter],
    queryFn: () =>
      api.get<ListResult<UserLookup> | PagedResult<UserLookup>>(
        '/identity/users/lookup/search',
        { params: { Filter: filter || undefined, MaxResultCount: 100, Sorting: 'userName' } },
      ),
    select: (data) => data.items ?? [],
    staleTime: 5 * 60 * 1000,
  });
}

/** Build an id → user map for quick display-name lookups. */
export function useUserMap(): Map<string, UserLookup> {
  const { data } = useUsers();
  return useMemo(() => {
    const map = new Map<string, UserLookup>();
    (data ?? []).forEach((u) => map.set(u.id, u));
    return map;
  }, [data]);
}
