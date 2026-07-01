/** Subset of ABP's /api/abp/application-configuration response we consume. */

export interface AbpCurrentUser {
  isAuthenticated: boolean;
  id: string | null;
  tenantId: string | null;
  userName: string | null;
  name: string | null;
  surName: string | null;
  email: string | null;
  emailVerified: boolean;
  roles: string[];
}

export interface AbpApplicationConfiguration {
  currentUser: AbpCurrentUser;
  auth: {
    grantedPolicies: Record<string, boolean>;
  };
}

export interface AuthUser {
  id: string;
  userName: string;
  name: string;
  email: string;
  roles: string[];
}
