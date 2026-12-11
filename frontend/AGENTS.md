# frontend/AGENTS.md

Vite + React 19 + TypeScript SPA for the football tournament system.
The app currently runs on **mock data**; the API is not wired yet.

## Stack

- Vite 8, React 19, TypeScript (strict, `verbatimModuleSyntax`)
- React Router 7 (`react-router-dom`)
- Tailwind CSS v4 via `@tailwindcss/vite` (no `tailwind.config.js`)
- oxlint for linting

## Commands

| Command | Purpose |
| --- | --- |
| `npm run dev` | Vite dev server on `http://localhost:5173` |
| `npm run build` | `tsc -b && vite build` |
| `npm run lint` | oxlint |
| `npm run preview` | Preview the production build |

From the repo root, `docker compose up -d` starts Postgres, the API and the
frontend dev server (frontend on `:5173`, API on `:5000`).

## Environment / API proxy

`vite.config.ts` proxies `/api` to `PROXY_TARGET`:

- default (local dev): `http://localhost:5000`
- Docker: `http://backend:5000` (set in `docker-compose.yml`)

`PROXY_TARGET` is read with `loadEnv(mode, process.cwd(), '')`, so it is **not**
prefixed with `VITE_`. Backend routes live under `/api/v1/*`; call them through
the proxy as `/api/v1/...` to avoid CORS in development.

## Structure

```
src/
  components/layout/   AppLayout, Navbar
  components/ui/       Button, Card, Badge, PageHeader, EmptyState, StatCard,
                       Field, Input, Select
  data/mockData.ts     mock users/teams/tournaments/applications/matches
  lib/format.ts        date/time formatting (uk-UA)
  lib/status.ts        status labels and badge tones
  pages/               one component per route
  types/api.ts         DTO types mirroring the backend
```

## Routes

| Path | Page |
| --- | --- |
| `/` | HomePage |
| `/login` | LoginPage |
| `/register` | RegisterPage |
| `/tournaments` | TournamentsPage |
| `/tournaments/:id` | TournamentDetailPage |
| `/teams` | TeamsPage |
| `/teams/:id` | TeamDetailPage |
| `/applications` | ApplicationsPage |
| `/matches` | MatchesPage |
| `/matches/:id` | MatchDetailPage |
| `*` | NotFoundPage |

## Conventions

- UI text is Ukrainian; code identifiers and comments are English.
- Use Tailwind utility classes only; theme is neutral **slate** with **blue**
  as the primary color. `src/index.css` only imports Tailwind and sets base body
  styles.
- Use named exports for components and pages (`export function X`).
- Type-only imports must use `import type` (`verbatimModuleSyntax` is on).
- Keep DTOs in `src/types/api.ts`; keep date/status helpers in `src/lib/`.
- Pages read from `src/data/mockData.ts`. Do not add API calls to pages until a
  service layer exists.

## Mock data notes

- `mockApplications` is seeded into `useState` in `ApplicationsPage`; approve /
  reject buttons update local state only and reset on reload.
- `mockUsers` documents the seed accounts: `admin@example.com` / `admin123`,
  `coach@example.com` / `coach123`, `fan@example.com` / `fan123`.

## Next steps (API integration)

1. Add `src/api/client.ts` (fetch wrapper with base `/api/v1`, JSON parsing and
   error handling) and per-resource modules (`auth`, `teams`, `tournaments`,
   `applications`, `matches`).
2. Add `AuthContext` + `ProtectedRoute`; store the JWT (localStorage) and call
   `GET /api/v1/auth/me` on load. Backend endpoints: `/auth/register`,
   `/auth/login`, `/auth/me`.
3. Replace `mockData` imports with service calls (`useEffect` + loading/error
   states); keep mock data for Storybook-like development if useful.
4. Add create/edit forms for tournaments, teams, applications and matches, and
   role-based UI (admin/coach/fan).
5. Add filtering/pagination to list pages.

## Verification

Always run `npm run lint && npm run build` before finishing. Docker files exist
but are untested here because Docker is not available in WSL; verify
`docker compose up -d` on a machine with Docker Desktop + WSL integration.
