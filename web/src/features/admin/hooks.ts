import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useApi } from '@/lib/useApi';
import type {
  GetPermissionListResultDto,
  IdentityRoleDto,
  IdentityUserCreateDto,
  IdentityUserDto,
  ListResult,
  PagedResult,
  PermissionAuditLogDto,
  UpdatePermissionsDto,
} from './types';

const MAX = 200;
const ROLE_PROVIDER = 'R';

// --- Roles -------------------------------------------------------------------

export function useRoles() {
  const api = useApi();
  return useQuery({
    queryKey: ['identity', 'roles'],
    queryFn: () =>
      api.get<PagedResult<IdentityRoleDto>>('/identity/roles', {
        params: { MaxResultCount: MAX, Sorting: 'name' },
      }),
  });
}

export function useCreateCustomRole() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) =>
      api.post<IdentityRoleDto>('/app/role-management/custom-role', { name }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['identity', 'roles'] }),
  });
}

export function useCloneRole() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: { sourceName: string; newName: string }) =>
      api.post<IdentityRoleDto>('/app/role-management/clone-role', input),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['identity', 'roles'] }),
  });
}

export function useDeleteCustomRole() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (name: string) =>
      api.delete('/app/role-management/custom-role', { params: { Name: name } }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['identity', 'roles'] }),
  });
}

// --- Role permissions --------------------------------------------------------

export function useRolePermissions(roleName: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: ['permissions', ROLE_PROVIDER, roleName],
    queryFn: () =>
      api.get<GetPermissionListResultDto>('/permission-management/permissions', {
        params: { providerName: ROLE_PROVIDER, providerKey: roleName },
      }),
    enabled: !!roleName,
  });
}

export function useUpdateRolePermissions(roleName: string | null) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: UpdatePermissionsDto) =>
      api.put('/permission-management/permissions', dto, {
        params: { providerName: ROLE_PROVIDER, providerKey: roleName },
      }),
    onSuccess: () =>
      qc.invalidateQueries({ queryKey: ['permissions', ROLE_PROVIDER, roleName] }),
  });
}

// --- Users -------------------------------------------------------------------

export function useUsers(filter: string) {
  const api = useApi();
  return useQuery({
    queryKey: ['identity', 'users', filter],
    queryFn: () =>
      api.get<PagedResult<IdentityUserDto>>('/identity/users', {
        params: { Filter: filter || undefined, MaxResultCount: MAX, Sorting: 'userName' },
      }),
  });
}

export function useCreateUser() {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (dto: IdentityUserCreateDto) =>
      api.post<IdentityUserDto>('/identity/users', dto),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['identity', 'users'] }),
  });
}

export function useUserRoles(userId: string | null) {
  const api = useApi();
  return useQuery({
    queryKey: ['identity', 'user-roles', userId],
    queryFn: () => api.get<ListResult<IdentityRoleDto>>(`/identity/users/${userId}/roles`),
    enabled: !!userId,
  });
}

export function useUpdateUserRoles(userId: string | null) {
  const api = useApi();
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (roleNames: string[]) =>
      api.put(`/identity/users/${userId}/roles`, { roleNames }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['identity', 'user-roles', userId] });
      qc.invalidateQueries({ queryKey: ['identity', 'users'] });
    },
  });
}

// --- Permission audit log ----------------------------------------------------

export interface AuditFilters {
  action?: string;
  actorUserId?: string;
  skipCount: number;
  maxResultCount: number;
}

export function useAuditLog(filters: AuditFilters) {
  const api = useApi();
  return useQuery({
    queryKey: ['permission-audit', filters],
    queryFn: () =>
      api.get<PagedResult<PermissionAuditLogDto>>('/app/permission-audit', {
        params: {
          Action: filters.action || undefined,
          ActorUserId: filters.actorUserId || undefined,
          Sorting: 'timestamp desc',
          SkipCount: filters.skipCount,
          MaxResultCount: filters.maxResultCount,
        },
      }),
  });
}
