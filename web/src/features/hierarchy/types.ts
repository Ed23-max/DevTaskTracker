/** Shared hierarchy domain types + enums, mirrored from web/swagger.json. */

export enum ContainerStatus {
  Planning = 0,
  Active = 1,
  OnHold = 2,
  Completed = 3,
  Archived = 4,
  Cancelled = 5,
}

/** ABP paged list envelope. */
export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

interface AuditedEntity {
  id: string;
  creationTime: string;
  creatorId: string | null;
  lastModificationTime: string | null;
  lastModifierId: string | null;
}

export interface WorkspaceDto extends AuditedEntity {
  title: string | null;
  description: string | null;
  ownerId: string | null;
  status: ContainerStatus;
  slug: string | null;
  color: string | null;
  startDate: string | null;
  dueDate: string | null;
  completedDate: string | null;
}

export interface CreateUpdateWorkspaceDto {
  title: string;
  description?: string | null;
  ownerId?: string | null;
  status: ContainerStatus;
  slug: string;
  color?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
  completedDate?: string | null;
}

export interface CompanyDto extends AuditedEntity {
  title: string | null;
  description: string | null;
  ownerId: string | null;
  workspaceId: string;
  status: ContainerStatus;
  industry: string | null;
  startDate: string | null;
  dueDate: string | null;
  completedDate: string | null;
}

export interface CreateUpdateCompanyDto {
  workspaceId: string;
  title: string;
  description?: string | null;
  ownerId?: string | null;
  status: ContainerStatus;
  industry?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
  completedDate?: string | null;
}

export interface ProjectDto extends AuditedEntity {
  title: string | null;
  description: string | null;
  ownerId: string | null;
  workspaceId: string;
  companyId: string;
  status: ContainerStatus;
  key: string | null;
  color: string | null;
  startDate: string | null;
  dueDate: string | null;
  completedDate: string | null;
}

export interface CreateUpdateProjectDto {
  workspaceId: string;
  companyId: string;
  title: string;
  description?: string | null;
  ownerId?: string | null;
  status: ContainerStatus;
  key: string;
  color?: string | null;
  startDate?: string | null;
  dueDate?: string | null;
  completedDate?: string | null;
}

export interface ProcessDto extends AuditedEntity {
  title: string | null;
  description: string | null;
  ownerId: string | null;
  projectId: string;
  status: ContainerStatus;
  order: number;
  startDate: string | null;
  dueDate: string | null;
  completedDate: string | null;
}

export interface CreateUpdateProcessDto {
  projectId: string;
  title: string;
  description?: string | null;
  ownerId?: string | null;
  status: ContainerStatus;
  order: number;
}

export interface ModuleDto extends AuditedEntity {
  title: string | null;
  description: string | null;
  ownerId: string | null;
  projectId: string;
  processId: string;
  status: ContainerStatus;
  order: number;
}

export interface CreateUpdateModuleDto {
  projectId: string;
  processId: string;
  title: string;
  description?: string | null;
  ownerId?: string | null;
  status: ContainerStatus;
  order: number;
}

/** Resource-scoped membership (workspace/project role assignment). */
export interface ResourceMemberDto {
  id: string;
  tenantId: string | null;
  resourceType: string | null;
  resourceId: string;
  userId: string;
  scopeRole: string | null;
  creationTime: string;
}

export interface GrantResourceRoleInput {
  resourceType: string;
  resourceId: string;
  userId: string;
  scopeRole: string;
}

/** Activity-log entry from the collaboration activity feed. */
export interface ActivityLogDto {
  id: string;
  entityType: string | null;
  entityId: string;
  userId: string | null;
  action: string | null;
  dataJson: string | null;
  timestamp: string;
}

/** ABP user lookup record (from /api/identity/users/lookup/search). */
export interface UserLookup {
  id: string;
  userName: string;
  name: string | null;
  surname: string | null;
  email: string | null;
}

export const CONTAINER_STATUS_LABELS: Record<ContainerStatus, string> = {
  [ContainerStatus.Planning]: 'Planning',
  [ContainerStatus.Active]: 'Active',
  [ContainerStatus.OnHold]: 'On Hold',
  [ContainerStatus.Completed]: 'Completed',
  [ContainerStatus.Archived]: 'Archived',
  [ContainerStatus.Cancelled]: 'Cancelled',
};

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'danger' | 'outline';

export const CONTAINER_STATUS_VARIANTS: Record<ContainerStatus, BadgeVariant> = {
  [ContainerStatus.Planning]: 'outline',
  [ContainerStatus.Active]: 'primary',
  [ContainerStatus.OnHold]: 'warning',
  [ContainerStatus.Completed]: 'success',
  [ContainerStatus.Archived]: 'default',
  [ContainerStatus.Cancelled]: 'danger',
};

export const CONTAINER_STATUS_OPTIONS = [
  ContainerStatus.Planning,
  ContainerStatus.Active,
  ContainerStatus.OnHold,
  ContainerStatus.Completed,
  ContainerStatus.Archived,
  ContainerStatus.Cancelled,
];

/** Format a full name from a user lookup record. */
export function userDisplayName(u: UserLookup | undefined): string {
  if (!u) return 'Unknown user';
  const full = [u.name, u.surname].filter(Boolean).join(' ').trim();
  return full || u.userName;
}
