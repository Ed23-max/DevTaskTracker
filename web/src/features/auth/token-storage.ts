/** Persistent token storage backed by localStorage. */

const ACCESS_KEY = 'devtracker.access_token';
const REFRESH_KEY = 'devtracker.refresh_token';
const EXPIRY_KEY = 'devtracker.expires_at';

export interface StoredTokens {
  accessToken: string;
  refreshToken: string | null;
  /** Epoch milliseconds at which the access token expires. */
  expiresAt: number;
}

export const tokenStorage = {
  get(): StoredTokens | null {
    const accessToken = localStorage.getItem(ACCESS_KEY);
    if (!accessToken) return null;
    const expiresRaw = localStorage.getItem(EXPIRY_KEY);
    return {
      accessToken,
      refreshToken: localStorage.getItem(REFRESH_KEY),
      expiresAt: expiresRaw ? Number(expiresRaw) : 0,
    };
  },

  set(tokens: StoredTokens): void {
    localStorage.setItem(ACCESS_KEY, tokens.accessToken);
    if (tokens.refreshToken) {
      localStorage.setItem(REFRESH_KEY, tokens.refreshToken);
    }
    localStorage.setItem(EXPIRY_KEY, String(tokens.expiresAt));
  },

  clear(): void {
    localStorage.removeItem(ACCESS_KEY);
    localStorage.removeItem(REFRESH_KEY);
    localStorage.removeItem(EXPIRY_KEY);
  },

  getAccessToken(): string | null {
    return localStorage.getItem(ACCESS_KEY);
  },

  getRefreshToken(): string | null {
    return localStorage.getItem(REFRESH_KEY);
  },
};
