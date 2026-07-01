# DevTracker — Web

The frontend shell for **DevTracker**, a developer project-management platform.
Built with Vite + React 18 + TypeScript, TailwindCSS, React Router v6, TanStack
Query v5, React Hook Form, and Axios. It talks to a headless ABP 9 / .NET 9 API
using OAuth2 (OpenIddict) + JWT.

This repo currently contains the **app shell** only: authentication, API-client
infrastructure, the design system, and a fully navigable set of placeholder
feature pages. Feature modules land later.

## Prerequisites

- Node 24+, npm 11+
- The DevTracker backend running at `https://localhost:44305`

## Getting started

```bash
cd web
cp .env.example .env      # already present; adjust if needed
npm install
npm run dev               # http://localhost:5173
```

### Environment

| Variable          | Default                    | Purpose                          |
| ----------------- | -------------------------- | -------------------------------- |
| `VITE_API_URL`    | `https://localhost:44305`  | Backend origin (proxy target)    |
| `VITE_CLIENT_ID`  | `DevTracker_App`           | OpenIddict client id             |

## Scripts

| Command             | Description                                  |
| ------------------- | -------------------------------------------- |
| `npm run dev`       | Start the Vite dev server with API proxy     |
| `npm run build`     | Type-check (`tsc -b`) and build for prod     |
| `npm run typecheck` | Type-check only, no emit                     |
| `npm run preview`   | Preview the production build                 |
| `npm run lint`      | Run ESLint (if configured)                   |

## How it fits together

### Dev proxy (no CORS)

`vite.config.ts` proxies `/api` and `/connect` to `VITE_API_URL` with
`secure:false, changeOrigin:true`. The app always calls **same-origin** paths
(`/api/...`, `/connect/token`), so there are no CORS issues in development.

### Authentication & token refresh

- `features/auth/token-service.ts` implements the OAuth2 **Resource Owner
  Password** grant against `/connect/token` (`grant_type=password`, scope
  `DevTracker offline_access`) and the **refresh_token** grant.
- Access + refresh tokens are persisted in `localStorage`
  (`features/auth/token-storage.ts`).
- `lib/api-client.ts` is an Axios instance with `baseURL: '/api'`, a request
  interceptor that attaches the bearer token, and a response interceptor that on
  `401` performs a **single-flight** refresh and retries the original request. If
  refresh fails it clears tokens and signals a logout.
- `features/auth/AuthProvider.tsx` fetches ABP's
  `/api/abp/application-configuration` after login to populate `currentUser` and
  `grantedPolicies`, exposing `user`, `login`, `logout`, `isAuthenticated`, and
  `hasPermission(name)` via `useAuth()`.
- `<ProtectedRoute>` redirects unauthenticated users to `/login`.

### App shell

- Collapsible **Sidebar** (sections + lucide icons, active highlighting, icon
  collapse, mobile drawer).
- **Topbar** with global search / command trigger, notifications, theme toggle,
  and user menu.
- **Command palette** (⌘K / Ctrl+K, `cmdk`) for fuzzy navigation.
- Keyboard shortcuts: `⌘/Ctrl+K` palette, `⌘/Ctrl+B` sidebar toggle.
- **ThemeProvider** toggles the `dark` class on `<html>`, persisted to
  `localStorage`, honoring `prefers-color-scheme` on first load.

## Project structure

```
web/
├─ index.html
├─ vite.config.ts            # dev proxy for /api and /connect
├─ tailwind.config.js        # darkMode:'class', CSS-variable palette
├─ src/
│  ├─ main.tsx / App.tsx     # providers + router
│  ├─ index.css              # theme tokens (light + dark)
│  ├─ lib/
│  │  ├─ api-client.ts       # axios + interceptors (single-flight refresh)
│  │  ├─ useApi.ts           # typed axios wrapper hook
│  │  ├─ env.ts / utils.ts
│  ├─ providers/             # ThemeProvider, QueryProvider
│  ├─ features/auth/         # token service/storage, AuthProvider, ProtectedRoute
│  ├─ components/
│  │  ├─ ui/                 # Button, Input, Card, Badge, Avatar, Dropdown,
│  │  │                      #   Modal, Spinner, EmptyState
│  │  └─ layout/             # Sidebar, Topbar, CommandPalette, AppLayout, nav
│  ├─ pages/                 # Login, Dashboard, module placeholders, 404
│  └─ routes/                # router config
```

## Building

```bash
npm run build
```

This runs `tsc -b` (0 TypeScript errors expected) followed by `vite build`.
