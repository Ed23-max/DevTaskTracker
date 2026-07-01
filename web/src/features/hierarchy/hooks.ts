import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import type {
  ActivityLogDto,
  CompanyDto,
  ContainerStatus,
  CreateUpdateCompanyDto,
  CreateUpdateModuleDto,
  CreateUpdateProcessDto,
  CreateUpdateProjectDto,
  CreateUpdateWorkspaceDto,
  GrantResourceRoleInput,
  ModuleDto,
  PagedResult,
  ProcessDto,
  ProjectDto,
  ResourceMemberDto,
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

export function useWorkspace(id: string | undefined) {
  const api = useApi();
  return useQuery({
    queryKey: ['workspace', id],
    queryFn: () => api.get<WorkspaceDto>(`/app/workspace/${id}`),
    enabled: !!id,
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

/**
 * Returns a predicate that reports whether a company title is already taken
 * within a workspace (case-insensitive), derived from the loaded company list.
 * Used to guard against duplicate company names before saving.
 */
export function useCompanyExists(workspaceId?: string) {
  const { data } = useCompanies(workspaceId);
  const items = data?.items ?? [];
  return (title: string, ignoreId?: string) => {
    const needle = title.trim().toLowerCase();
    if (!needle) return false;
    return items.some(
      (c) => c.id !== ignoreId && (c.title ?? '').trim().toLowerCase() === needle,
    );
  };
}

export function useSaveCompany() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, dto }: { id?: string; dto: CreateUpdateCompanyDto }) =>
      id
        ? api.put<CompanyDto>(`/app/company/${id}`, dto)
        : api.post<CompanyDto>('/app/company', dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['companies'] }),
  });
}

export function useDeleteCompany() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => api.delete(`/app/company/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['companies'] }),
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

/**
 * Set a process's ContainerStatus (Archive/restore) by replaying its full DTO.
 * PUT requires the whole CreateUpdate payload, so the caller passes the item.
 */
export function useSetProcessStatus(projectId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ item, status }: { item: ProcessDto; status: ContainerStatus }) =>
      api.put<ProcessDto>(`/app/process/${item.id}`, {
        projectId,
        title: item.title ?? '',
        description: item.description,
        ownerId: item.ownerId,
        status,
        order: item.order,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['processes', projectId] }),
  });
}

export function useSetModuleStatus(projectId: string) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ item, status }: { item: ModuleDto; status: ContainerStatus }) =>
      api.put<ModuleDto>(`/app/module/${item.id}`, {
        projectId,
        processId: item.processId,
        title: item.title ?? '',
        description: item.description,
        ownerId: item.ownerId,
        status,
        order: item.order,
      }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['modules', projectId] }),
  });
}

// --- Resource authorization (workspace/project members) ----------------------

export function useResourceMembers(resourceId: string | undefined, resourceType: string) {
  const api = useApi();
  return useQuery({
    queryKey: ['resource-members', resourceType, resourceId],
    queryFn: () =>
      api.get<ResourceMemberDto[]>(
        `/app/resource-authorization/for-resource/${resourceId}`,
        { params: { resourceType } },
      ),
    enabled: !!resourceId,
  });
}

export function useGrantResourceRole() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: GrantResourceRoleInput) =>
      api.post('/app/resource-authorization/grant', input),
    onSuccess: (_d, input) =>
      qc.invalidateQueries({
        queryKey: ['resource-members', input.resourceType, input.resourceId],
      }),
  });
}

export function useRevokeResourceRole() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: GrantResourceRoleInput) =>
      api.post('/app/resource-authorization/revoke', input),
    onSuccess: (_d, input) =>
      qc.invalidateQueries({
        queryKey: ['resource-members', input.resourceType, input.resourceId],
      }),
  });
}

// --- Activity log ------------------------------------------------------------

export function useActivityLog(entityType: string, entityId: string | undefined) {
  const api = useApi();
  return useQuery({
    queryKey: ['activity-log', entityType, entityId],
    queryFn: () =>
      api.get<PagedResult<ActivityLogDto>>('/app/activity-log', {
        params: {
          EntityType: entityType,
          EntityId: entityId,
          MaxResultCount: MAX,
          Sorting: 'timestamp desc',
        },
      }),
    enabled: !!entityId,
  });
}
