/** Centralised access to build-time environment configuration. */
export const env = {
  apiUrl: import.meta.env.VITE_API_URL ?? 'https://localhost:44305',
  clientId: import.meta.env.VITE_CLIENT_ID ?? 'DevTracker_App',
  scope: 'DevTracker offline_access',
} as const;
