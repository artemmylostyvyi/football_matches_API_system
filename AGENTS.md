# AGENTS.md

Monorepo for **PitchPulse**, a fullstack football tournament management platform.

## Workspace Layout

- `packages/shared/` (`@football/shared`) — Shared TypeScript domain contracts, bracket/standings types, and Ukrainian status/stage labels.
- `apps/api/` (`@football/api`) — NestJS 11 + TypeScript REST API (port 5000): JWT Auth, RBAC (`admin`, `coach`, `fan`), Swagger OpenAPI (`/api/docs`), `class-validator` DTOs, Playoff Bracket Engine, League Standings Engine, PostgreSQL with automatic stateful in-memory fallback, Jest unit & Supertest E2E tests.
- `apps/web/` (`@football/web`) — Next.js 15 (App Router) + React 19 + Redux Toolkit + Tailwind CSS v4 (port 3000): Interactive Playoff Bracket Visualizer, League Standings Table, Match Center, Role-based UI, Vitest + React Testing Library tests.
- `docs/ARCHITECTURE.md` — Ukrainian architectural learning guide.
- `docker-compose.yml` — PostgreSQL 16 + NestJS API + Next.js Web.

## Commands

| Command | Purpose |
| --- | --- |
| `npm run install:all` | Install dependencies for shared, api, and web |
| `npm run build:shared` | Compile `@football/shared` |
| `npm run dev:api` | Start NestJS API on `:5000` (Swagger on `/api/docs`) |
| `npm run dev:web` | Start Next.js Web on `:3000` |
| `npm run typecheck` | Run `tsc --noEmit` across all packages |
| `npm test` | Run NestJS unit + E2E tests and Next.js Vitest suite |
| `npm run build` | Production build for shared, api, and web |
| `npm run db:migrate` | Create/update PostgreSQL enums and tables |
| `npm run db:seed` | Seed development data into PostgreSQL |
| `docker compose up -d --build` | Run full stack in Docker |

## Conventions

- Backend code comments and user-facing API/UI messages are Ukrainian.
- Git commit messages are English, Conventional Commits.
- Always build `packages/shared` after editing shared types before building `apps/api` or `apps/web`.
- Keep `node_modules/`, `dist/`, `.next/`, and `.env` out of git.
