# PitchPulse — Football Tournament Management Platform

Повноцінна фулстек-платформа для управління футбольними турнірами, автоматичної генерації інтерактивних сіток плей-оф, підрахунку турнірних таблиць, модерації заявок та рольового доступу (RBAC).

## Архітектура проєкту

```mermaid
flowchart LR
    Browser["Browser (Next.js 15 App Router)"]
    Redux["Redux Toolkit Store (6 slices)"]
    Proxy["Next.js /api/* Rewrites"]
    Nest["NestJS 11 REST API (:5000)"]
    Swagger["Swagger / OpenAPI (/api/docs)"]
    Engines["Bracket & Standings Engines"]
    PG[("PostgreSQL 16")]
    Mem[("Stateful In-Memory Fallback")]

    Browser <--> Redux
    Redux --> Proxy --> Nest
    Nest --> Swagger
    Nest --> Engines
    Nest --> PG
    Nest -. "якщо Postgres не запущений" .-> Mem
```

## Стек технологій

| Шар | Технології |
| --- | --- |
| **Monorepo** | `apps/api`, `apps/web`, `packages/shared` (`@football/shared`) |
| **Backend** | **NestJS 11**, TypeScript, JWT + RBAC Guards (`admin` / `coach` / `fan`), `class-validator`, **Swagger OpenAPI**, PostgreSQL (`pg`) |
| **Frontend** | **Next.js 15** (App Router), React 19, **Redux Toolkit**, Tailwind CSS v4, Lucide Icons |
| **Тестування** | **Jest** + **Supertest** (Unit + HTTP E2E для API), **Vitest** + **React Testing Library** (Slices + UI компоненти) |
| **DevOps** | Multi-stage Dockerfiles, `docker-compose.yml` (Postgres 16 + API + Web), GitHub Actions CI |

## Ключові можливості

- **Інтерактивна турнірна сітка (Playoff Bracket)**:
  - Класичний посів (`1 vs 8`, `4 vs 5`, `2 vs 7`, `3 vs 6`) і підтримка BYE, якщо кількість команд не є степенем двійки.
  - Автоматичне просування переможця в слот наступного раунду (`next_match_id` + `next_match_slot`) одразу після збереження результату матчу.
  - Підтримка серії пенальті (`winner_team_id`) у разі нічиєї в плей-оф та автоматична коронація чемпіона після фіналу.
- **Турнірна таблиця ліги (Standings Engine)**:
  - Автоматичний розрахунок очок (`3/1/0`), різниці м'ячів, тайбрейкерів та кольорової форми останніх 5 матчів (`В` / `Н` / `П`).
- **JWT-авторизація та RBAC**:
  - Три ролі (`admin`, `coach`, `fan`) із захистом на рівні NestJS Guards (`JwtAuthGuard`, `RolesGuard`) та адаптивним інтерфейсом.
  - На сторінці `/login` доступний **демо-вхід одним кліком** для кожної ролі.
- **Swagger OpenAPI документація**:
  - Інтерактивний інтерфейс для тестування всіх ендпоїнтів за адресою `http://localhost:5000/api/docs`.
- **Zero-Config режим запуску**:
  - Якщо PostgreSQL запущено — API працює з реальною БД. Якщо БД не запущено — API автоматично перемикається на повнофункціональне stateful in-memory сховище з 8 українськими клубами, активним Кубком України, Прем'єр-Лігою та відкритим Зимовим Суперкубком.

## Структура репозиторію

```text
├── apps/
│   ├── api/                 # NestJS 11 REST API (модулі, guards, engines, Swagger, Jest unit + E2E)
│   └── web/                 # Next.js 15 App Router + Redux Toolkit + Tailwind CSS v4 + Vitest
├── packages/
│   └── shared/              # Спільні TypeScript-контракти (DTO, Bracket, Standings, константи)
├── docs/
│   └── ARCHITECTURE.md      # Навчальний гайд по архітектурі великого фулстек-проєкту
├── .github/workflows/ci.yml # Автоматичний CI (typecheck + тести + build)
├── docker-compose.yml       # Оркестрація PostgreSQL 16 + API + Web
└── package.json             # Кореневі команди для всього монорепозиторію
```

## Швидкий старт

### Варіант 1: Локально (без Docker, працює миттєво)

```bash
# 1. Встановити залежності та зібрати спільний пакет
npm run install:all
npm run build:shared

# 2. У першому терміналі — запустити NestJS API (:5000)
npm run dev:api

# 3. У другому терміналі — запустити Next.js Web (:3000)
npm run dev:web
```

Відкрийте:
- Фронтенд: `http://localhost:3000`
- Swagger API Docs: `http://localhost:5000/api/docs`

### Варіант 2: Через Docker Compose (із PostgreSQL 16)

```bash
docker compose up -d --build
```

### Демо-акаунти

| Роль | Email | Пароль | Права |
| --- | --- | --- | --- |
| **Admin** | `admin@example.com` | `admin123` | Повний доступ: генерація сіток, оновлення рахунків, модерація заявок |
| **Coach** | `coach@example.com` | `coach123` | Створення турнірів, реєстрація команд, подача заявок |
| **Fan** | `fan@example.com` | `fan123` | Перегляд сіток, таблиць, обрані клуби |

## Команди розробки та тестування

```bash
npm run typecheck     # TypeScript-перевірка всіх 3 пакетів
npm test              # Jest unit + HTTP E2E (API) + Vitest RTL (Web)
npm run build         # Повна production-збірка shared + api + web
npm run db:migrate    # Міграція PostgreSQL
npm run db:seed       # Наповнення PostgreSQL демо-даними
```

## Навчальна документація

Детальний розбір архітектури, патернів NestJS, Next.js App Router, Redux Toolkit, алгоритму турнірної сітки та піраміди тестування — у файлі [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).
