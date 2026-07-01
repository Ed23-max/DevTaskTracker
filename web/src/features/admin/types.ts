/** Shapes consumed by the Admin surfaces, verified against web/swagger.json. */

export interface PagedResult<T> {
  items: T[];
  totalCount: number;
}

export interface ListResult<T> {
  items: T[];
}

/** Volo.Abp.Identity.IdentityRoleDto */
export interface IdentityRoleDto {
  id: string;
  name: string | null;
  isDefault: boolean;
  isStatic: boolean;
  isPublic: boolean;
  concurrencyStamp: string | null;
}

/** Volo.Abp.Identity.IdentityUserDto (subset) */
export interface IdentityUserDto {
  id: string;
  userName: string | null;
  name: string | null;
  surname: string | null;
  email: string | null;
  phoneNumber: string | null;
  isActive: boolean;
  emailConfirmed: boolean;
}

/** Volo.Abp.Identity.IdentityUserCreateDto — exact shape POSTed to /identity/users. */
export interface IdentityUserCreateDto {
  userName: string;
  email: string;
  password: string;
  name?: string | null;
  surname?: string | null;
  phoneNumber?: string | null;
  isActive: boolean;
  lockoutEnabled: boolean;
  roleNames?: string[] | null;
}

/** Volo.Abp.PermissionManagement.ProviderInfoDto */
export interface ProviderInfoDto {
  providerName: string | null;
  providerKey: string | null;
}

/** Volo.Abp.PermissionManagement.PermissionGrantInfoDto */
export interface PermissionGrantInfoDto {
  name: string;
  displayName: string | null;
  parentName: string | null;
  isGranted: boolean;
  allowedProviders: string[] | null;
  grantedProviders: ProviderInfoDto[] | null;
}

/** Volo.Abp.PermissionManagement.PermissionGroupDto */
export interface PermissionGroupDto {
  name: string | null;
  displayName: string | null;
  permissions: PermissionGrantInfoDto[] | null;
}

/** Volo.Abp.PermissionManagement.GetPermissionListResultDto */
export interface GetPermissionListResultDto {
  entityDisplayName: string | null;
  groups: PermissionGroupDto[] | null;
}

/** Volo.Abp.PermissionManagement.UpdatePermissionsDto */
export interface UpdatePermissionDto {
  name: string;
  isGranted: boolean;
}
export interface UpdatePermissionsDto {
  permissions: UpdatePermissionDto[];
}

/** DevTracker.Access.PermissionAuditLogDto */
export interface PermissionAuditLogDto {
  id: string;
  actorUserId: string | null;
  action: string | null;
  targetType: string | null;
  targetId: string | null;
  dataJson: string | null;
  timestamp: string;
  creationTime: string;
}
