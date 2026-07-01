import axios, {
  AxiosError,
  type AxiosInstance,
  type InternalAxiosRequestConfig,
} from 'axios';
import { tokenStorage } from '@/features/auth/token-storage';
import { tokenService } from '@/features/auth/token-service';

/**
 * Axios instance targeting the same-origin `/api` path, which the Vite dev
 * proxy forwards to the ABP backend. In production this can be pointed at the
 * real gateway via a reverse proxy with identical semantics.
 */
export const apiClient: AxiosInstance = axios.create({
  baseURL: '/api',
  headers: {
    'Content-Type': 'application/json',
    // ABP wraps errors when this header is present.
    'X-Requested-With': 'XMLHttpRequest',
  },
});

type RetriableConfig = InternalAxiosRequestConfig & { _retry?: boolean };

// --- Request interceptor: attach bearer token ---------------------------------
apiClient.interceptors.request.use((config) => {
  const token = tokenStorage.getAccessToken();
  if (token) {
    config.headers.set('Authorization', `Bearer ${token}`);
  }
  return config;
});

// --- Response interceptor: single-flight 401 → refresh → retry ----------------

/** In-flight refresh promise shared by all concurrent 401s. */
let refreshPromise: Promise<string> | null = null;

/** Callbacks invoked when a refresh fails hard (forces logout in the app). */
const authFailureListeners = new Set<() => void>();

export function onAuthFailure(listener: () => void): () => void {
  authFailureListeners.add(listener);
  return () => authFailureListeners.delete(listener);
}

function notifyAuthFailure(): void {
  authFailureListeners.forEach((fn) => fn());
}

async function runRefresh(): Promise<string> {
  const tokens = await tokenService.refresh();
  return tokens.accessToken;
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetriableConfig | undefined;
    const status = error.response?.status;

    if (
      status !== 401 ||
      !original ||
      original._retry ||
      // Never try to refresh the refresh call itself.
      original.url?.includes('/connect/token')
    ) {
      return Promise.reject(error);
    }

    if (!tokenStorage.getRefreshToken()) {
      notifyAuthFailure();
      return Promise.reject(error);
    }

    original._retry = true;

    try {
      // Single-flight: only one refresh runs at a time.
      if (!refreshPromise) {
        refreshPromise = runRefresh().finally(() => {
          refreshPromise = null;
        });
      }
      const newToken = await refreshPromise;
      original.headers.set('Authorization', `Bearer ${newToken}`);
      return apiClient(original);
    } catch (refreshError) {
      tokenStorage.clear();
      notifyAuthFailure();
      return Promise.reject(refreshError);
    }
  },
);
