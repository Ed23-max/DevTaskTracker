import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import type {
  CompanyDto,
  ContainerStatus,
  CreateUpdateModuleDto,
  CreateUpdateProcessDto,
  CreateUpdateProjectDto,
  CreateUpdateWorkspaceDto,
  ModuleDto,
  PagedResult,
  ProcessDto,
  ProjectDto,
  WorkspaceDto,
} from './types';

const MAX = 200;

// --- Workspaces --------------------------------------------------------------

export interface WorkspaceFilters {
  status?: ContainerStatus;
  filter?: string;
}

export function useWorkspaces(filters: WorkspaceFilters = {}) {
  const api = useApi();
  return useQuery({
    queryKey: ['workspaces', filters],
    queryFn: () =>
      api.get<PagedResult<WorkspaceDto>>('/app/workspace', {
        params: {
          Status: filters.status,
          Filter: filters.filter || undefined,
          MaxResultCount: MAX,
          Sorting: 'title',
        },
      }),
  });
}

export function useSaveWorkspace() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id?: string; dto: CreateUpdateWorkspaceDto }) =>
      id
        ? api.put<WorkspaceDto>(`/app/workspace/${id}`, dto)
        : api.post<WorkspaceDto>('/app/workspace', dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['workspaces'] }),
  });
}

export function useDeleteWorkspace() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/workspace/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['workspaces'] }),
  });
}

// --- Companies ---------------------------------------------------------------

export function useCompanies(workspaceId?: string) {
  const api = useApi();
  return useQuery({
    queryKey: ['companies', workspaceId ?? 'all'],
    queryFn: () =>
      api.get<PagedResult<CompanyDto>>('/app/company', {
        params: {
          WorkspaceId: workspaceId || undefined,
          MaxResultCount: MAX,
          Sorting: 'title',
        },
      }),
  });
}

// --- Projects ----------------------------------------------------------------

export interface ProjectFilters {
  workspaceId?: string;
  companyId?: string;
  status?: ContainerStatus;
  filter?: string;
}

export function useProjects(filters: ProjectFilters = {}) {
  const api = useApi();
  return useQuery({
    queryKey: ['projects', filters],
    queryFn: () =>
      api.get<PagedResult<ProjectDto>>('/app/project', {
        params: {
          WorkspaceId: filters.workspaceId || undefined,
          CompanyId: filters.companyId || undefined,
          Status: filters.status,
          Filter: filters.filter || undefined,
          MaxResultCount: MAX,
          Sorting: 'title',
        },
      }),
  });
}

export function useProject(id: string | undefined) {
  const api = useApi();
  return useQuery({
    queryKey: ['project', id],
    queryFn: () => api.get<ProjectDto>(`/app/project/${id}`),
    enabled: !!id,
  });
}

export function useSaveProject() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id?: string; dto: CreateUpdateProjectDto }) =>
      id
        ? api.put<ProjectDto>(`/app/project/${id}`, dto)
        : api.post<ProjectDto>('/app/project', dto),
    onSuccess: (_data, vars) => {
      qc.invalidateQueries({ queryKey: ['projects'] });
      if (vars.id) qc.invalidateQueries({ queryKey: ['project', vars.id] });
    },
  });
}

export function useDeleteProject() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/project/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['projects'] }),
  });
}

// --- Processes ---------------------------------------------------------------

export function useProcesses(projectId: string | undefined) {
  const api = useApi();
  return useQuery({
    queryKey: ['processes', projectId],
    queryFn: () =>
      api.get<PagedResult<ProcessDto>>('/app/process', {
        params: { ProjectId: projectId, MaxResultCount: MAX, Sorting: 'order' },
      }),
    enabled: !!projectId,
  });
}

export function useSaveProcess() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id?: string; dto: CreateUpdateProcessDto }) =>
      id
        ? api.put<ProcessDto>(`/app/process/${id}`, dto)
        : api.post<ProcessDto>('/app/process', dto),
    onSuccess: (_d, vars) =>
      qc.invalidateQueries({ queryKey: ['processes', vars.dto.projectId] }),
  });
}

export function useDeleteProcess(projectId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/process/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['processes', projectId] }),
  });
}

// --- Modules -----------------------------------------------------------------

export function useModules(projectId: string | undefined) {
  const api = useApi();
  return useQuery({
    queryKey: ['modules', projectId],
    queryFn: () =>
      api.get<PagedResult<ModuleDto>>('/app/module', {
        params: { ProjectId: projectId, MaxResultCount: MAX, Sorting: 'order' },
      }),
    enabled: !!projectId,
  });
}

export function useSaveModule() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id?: string; dto: CreateUpdateModuleDto }) =>
      id
        ? api.put<ModuleDto>(`/app/module/${id}`, dto)
        : api.post<ModuleDto>('/app/module', dto),
    onSuccess: (_d, vars) =>
      qc.invalidateQueries({ queryKey: ['modules', vars.dto.projectId] }),
  });
}

export function useDeleteModule(projectId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/module/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['modules', projectId] }),
  });
}
