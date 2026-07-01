import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import type {
  CreateUpdateSavedFilterDto,
  PagedResult,
  SavedFilterDto,
} from './types';

const key = (entityType: string) => ['saved-filters', entityType];

/** List saved filters for an entity type (own + shared, per backend policy). */
export function useSavedFilters(entityType: string) {
  const api = useApi();
  return useQuery({
    queryKey: key(entityType),
    queryFn: () =>
      api.get<PagedResult<SavedFilterDto>>('/app/saved-filter', {
        params: {
          EntityType: entityType,
          MaxResultCount: 100,
          Sorting: 'name',
        },
      }),
    select: (data) => data.items,
  });
}

/** Create a saved filter. */
export function useSaveFilter(entityType: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: CreateUpdateSavedFilterDto) =>
      api.post<SavedFilterDto>('/app/saved-filter', body),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(entityType) }),
  });
}

/** Update a saved filter. */
export function useUpdateFilter(entityType: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, body }: { id: string; body: CreateUpdateSavedFilterDto }) =>
      api.put<SavedFilterDto>(`/app/saved-filter/${id}`, body),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(entityType) }),
  });
}

/** Delete a saved filter. */
export function useDeleteFilter(entityType: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete<void>(`/app/saved-filter/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: key(entityType) }),
  });
}
