import { env } from '@/lib/env';
import { tokenStorage, type StoredTokens } from './token-storage';

/** Shape of a successful OpenIddict /connect/token response. */
interface TokenResponse {
  access_token: string;
  refresh_token?: string;
  expires_in: number;
  token_type: string;
  scope?: string;
}

interface TokenErrorResponse {
  error?: string;
  error_description?: string;
}

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AuthError';
  }
}

function toStoredTokens(res: TokenResponse): StoredTokens {
  return {
    accessToken: res.access_token,
    refreshToken: res.refresh_token ?? tokenStorage.getRefreshToken(),
    // Subtract a small skew so we refresh slightly early.
    expiresAt: Date.now() + (res.expires_in - 30) * 1000,
  };
}

async function requestToken(body: URLSearchParams): Promise<StoredTokens> {
  // Same-origin call through the Vite dev proxy → backend /connect/token.
  const response = await fetch('/connect/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body,
  });

  const data = (await response.json().catch(() => ({}))) as
    | TokenResponse
    | TokenErrorResponse;

  if (!response.ok) {
    const err = data as TokenErrorResponse;
    const message =
      err.error_description ||
      err.error ||
      `Authentication failed (${response.status})`;
    throw new AuthError(message);
  }

  const tokens = toStoredTokens(data as TokenResponse);
  tokenStorage.set(tokens);
  return tokens;
}

export const tokenService = {
  /** Resource Owner Password Credentials grant. */
  async login(username: string, password: string): Promise<StoredTokens> {
    const body = new URLSearchParams({
      grant_type: 'password',
      username,
      password,
      client_id: env.clientId,
      scope: env.scope,
    });
    return requestToken(body);
  },

  /** Exchange the refresh token for a fresh access token. */
  async refresh(): Promise<StoredTokens> {
    const refreshToken = tokenStorage.getRefreshToken();
    if (!refreshToken) {
      throw new AuthError('No refresh token available');
    }
    const body = new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
      client_id: env.clientId,
      scope: env.scope,
    });
    return requestToken(body);
  },

  logout(): void {
    tokenStorage.clear();
  },

  isAuthenticated(): boolean {
    return tokenStorage.getAccessToken() != null;
  },
};
