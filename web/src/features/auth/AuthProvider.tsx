import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { onAuthFailure } from '@/lib/api-client';
import { tokenService } from './token-service';
import { fetchApplicationConfiguration } from './application-configuration';
import { AuthContext, type AuthContextValue } from './auth-context';
import type { AbpApplicationConfiguration, AuthUser } from './types';

function mapUser(config: AbpApplicationConfiguration): AuthUser | null {
  const cu = config.currentUser;
  if (!cu.isAuthenticated || !cu.id) return null;
  return {
    id: cu.id,
    userName: cu.userName ?? '',
    name: [cu.name, cu.surName].filter(Boolean).join(' ') || cu.userName || '',
    email: cu.email ?? '',
    roles: cu.roles ?? [],
  };
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [grantedPolicies, setGrantedPolicies] = useState<Record<string, boolean>>(
    {},
  );
  const [isLoading, setIsLoading] = useState(true);
  const mounted = useRef(true);

  const clearSession = useCallback(() => {
    tokenService.logout();
    setUser(null);
    setGrantedPolicies({});
  }, []);

  const loadSession = useCallback(async () => {
    if (!tokenService.isAuthenticated()) {
      setUser(null);
      setGrantedPolicies({});
      return;
    }
    try {
      const config = await fetchApplicationConfiguration();
      const mapped = mapUser(config);
      if (mapped) {
        setUser(mapped);
        setGrantedPolicies(config.auth?.grantedPolicies ?? {});
      } else {
        clearSession();
      }
    } catch {
      clearSession();
    }
  }, [clearSession]);

  // Bootstrap: restore session from stored tokens on first mount.
  useEffect(() => {
    mounted.current = true;
    void (async () => {
      await loadSession();
      if (mounted.current) setIsLoading(false);
    })();
    return () => {
      mounted.current = false;
    };
  }, [loadSession]);

  // React to hard auth failures bubbled up from the axios interceptor.
  useEffect(() => onAuthFailure(clearSession), [clearSession]);

  const login = useCallback(
    async (username: string, password: string) => {
      await tokenService.login(username, password);
      await loadSession();
    },
    [loadSession],
  );

  const logout = useCallback(() => {
    clearSession();
  }, [clearSession]);

  const hasPermission = useCallback(
    (name: string) => grantedPolicies[name] === true,
    [grantedPolicies],
  );

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      isAuthenticated: user != null,
      isLoading,
      login,
      logout,
      hasPermission,
    }),
    [user, isLoading, login, logout, hasPermission],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
