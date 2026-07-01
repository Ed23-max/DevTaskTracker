import { useMemo } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import type {
  AddWalkthroughNoteDto,
  CreateUpdateWalkthroughDto,
  PagedResult,
  WalkthroughDto,
} from './types';

const MAX = 200;

/** Lightweight project option for the project Combobox. */
export interface ProjectOption {
  id: string;
  title: string | null;
}

/** Lightweight process option for the process Combobox. */
export interface ProcessOption {
  id: string;
  title: string | null;
  projectId: string;
}

/** All walkthroughs (optionally filtered by builder), notes eagerly included. */
export function useWalkthroughs(builderId?: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: ['walkthroughs', 'list', builderId ?? 'all'],
    queryFn: () =>
      api.get<PagedResult<WalkthroughDto>>('/app/walkthrough', {
        params: {
          BuilderId: builderId || undefined,
          MaxResultCount: MAX,
          Sorting: 'nextSessionAt',
        },
      }),
    select: (data) => data.items,
  });
}

/** Projects for the anchor selector. */
export function useProjectOptions() {
  const api = useApi();
  return useQuery({
    queryKey: ['walkthroughs', 'projects'],
    queryFn: () =>
      api.get<PagedResult<ProjectOption>>('/app/project', {
        params: { MaxResultCount: MAX, Sorting: 'title' },
      }),
    select: (data) => data.items,
  });
}

/** Processes for the anchor selector, scoped to a project when one is chosen. */
export function useProcessOptions(projectId?: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: ['walkthroughs', 'processes', projectId ?? 'all'],
    queryFn: () =>
      api.get<PagedResult<ProcessOption>>('/app/process', {
        params: {
          ProjectId: projectId || undefined,
          MaxResultCount: MAX,
          Sorting: 'title',
        },
      }),
    select: (data) => data.items,
  });
}

export function useSaveWalkthrough() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id?: string; dto: CreateUpdateWalkthroughDto }) =>
      id
        ? api.put<WalkthroughDto>(`/app/walkthrough/${id}`, dto)
        : api.post<WalkthroughDto>('/app/walkthrough', dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['walkthroughs', 'list'] }),
  });
}

export function useDeleteWalkthrough() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/walkthrough/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['walkthroughs', 'list'] }),
  });
}

export function useAddWalkthroughNote() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id: string; dto: AddWalkthroughNoteDto }) =>
      api.post<WalkthroughDto>(`/app/walkthrough/${id}/note`, dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['walkthroughs', 'list'] }),
  });
}

/** Splits walkthroughs into upcoming (future session) and past/unscheduled. */
export function usePartitionedWalkthroughs(items: WalkthroughDto[] | undefined) {
  return useMemo(() => {
    const now = Date.now();
    const upcoming: WalkthroughDto[] = [];
    const past: WalkthroughDto[] = [];
    for (const w of items ?? []) {
      const at = w.nextSessionAt ? new Date(w.nextSessionAt).getTime() : null;
      if (at !== null && at >= now) upcoming.push(w);
      else past.push(w);
    }
    upcoming.sort(
      (a, b) =>
        new Date(a.nextSessionAt!).getTime() - new Date(b.nextSessionAt!).getTime(),
    );
    past.sort((a, b) => {
      const at = a.nextSessionAt ? new Date(a.nextSessionAt).getTime() : 0;
      const bt = b.nextSessionAt ? new Date(b.nextSessionAt).getTime() : 0;
      return bt - at;
    });
    return { upcoming, past };
  }, [items]);
}
