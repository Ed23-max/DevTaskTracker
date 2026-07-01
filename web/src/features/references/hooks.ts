import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import type { PagedResult } from '@/features/hierarchy/types';
import type { CreateUpdateReferenceLinkDto, ReferenceLinkDto } from './types';

/** List reference links for a polymorphic entity (WorkItem, Process, …). */
export function useReferenceLinks(
  entityType: string,
  entityId: string | undefined,
  enabled = true,
) {
  const api = useApi();
  return useQuery({
    queryKey: ['reference-links', entityType, entityId],
    queryFn: () =>
      api.get<PagedResult<ReferenceLinkDto>>('/app/reference-link', {
        params: {
          EntityType: entityType,
          EntityId: entityId,
          MaxResultCount: 200,
          Sorting: 'creationTime desc',
        },
      }),
    enabled: enabled && !!entityId,
  });
}

/** Create (no id) or update (with id) a reference link. */
export function useSaveReferenceLink(entityType: string, entityId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id?: string; dto: CreateUpdateReferenceLinkDto }) =>
      id
        ? api.put<ReferenceLinkDto>(`/app/reference-link/${id}`, dto)
        : api.post<ReferenceLinkDto>('/app/reference-link', dto),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ['reference-links', entityType, entityId] }),
  });
}

export function useDeleteReferenceLink(entityType: string, entityId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/reference-link/${id}`),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ['reference-links', entityType, entityId] }),
  });
}
