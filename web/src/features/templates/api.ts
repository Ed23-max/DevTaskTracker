import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import type {
  CreateFromProcessInput,
  CreateUpdateProcessTemplateDto,
  InstantiateTemplateInput,
  PagedResult,
  ProcessInstantiationResultDto,
  ProcessLite,
  ProcessTemplateDto,
  ProjectLite,
} from './types';

const KEY = ['process-templates'];

// --- Templates ---------------------------------------------------------------

export function useTemplates(filter: string) {
  const api = useApi();
  return useQuery({
    queryKey: [...KEY, 'list', filter],
    queryFn: () =>
      api.get<PagedResult<ProcessTemplateDto>>('/app/process-template', {
        params: { Filter: filter || undefined, MaxResultCount: 100, Sorting: 'name' },
      }),
    staleTime: 30_000,
  });
}

export function useTemplate(id: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: [...KEY, 'detail', id],
    queryFn: () => api.get<ProcessTemplateDto>(`/app/process-template/${id}`),
    enabled: !!id,
  });
}

export function useSaveTemplate() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id?: string; dto: CreateUpdateProcessTemplateDto }) =>
      id
        ? api.put<ProcessTemplateDto>(`/app/process-template/${id}`, dto)
        : api.post<ProcessTemplateDto>('/app/process-template', dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useDeleteTemplate() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/process-template/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useCreateFromProcess() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateFromProcessInput) =>
      api.post<ProcessTemplateDto>('/app/process-template/from-process', input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

export function useInstantiateTemplate() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: InstantiateTemplateInput) =>
      api.post<ProcessInstantiationResultDto>('/app/process-template/instantiate', input),
    onSuccess: () => qc.invalidateQueries({ queryKey: KEY }),
  });
}

// --- Selector data -----------------------------------------------------------

export function useProjectsLite() {
  const api = useApi();
  return useQuery({
    queryKey: [...KEY, 'projects'],
    queryFn: () =>
      api.get<PagedResult<ProjectLite>>('/app/project', {
        params: { MaxResultCount: 200, Sorting: 'title' },
      }),
    staleTime: 60_000,
  });
}

export function useProcessesLite(projectId: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: [...KEY, 'processes', projectId],
    queryFn: () =>
      api.get<PagedResult<ProcessLite>>('/app/process', {
        params: { ProjectId: projectId, MaxResultCount: 200, Sorting: 'order' },
      }),
    enabled: !!projectId,
    staleTime: 30_000,
  });
}
