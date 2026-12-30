# Архітектурний гайд PitchPulse (Навчальний посібник)

Цей документ пояснює, як влаштований великий фулстек TypeScript-проєкт на прикладі **PitchPulse**, щоб ти міг вивчати кожен шар і застосовувати ці підходи у власних проєктах.

---

## 1. Навіщо потрібен Monorepo (`apps/` + `packages/`)

У реальних продуктових командах бекенд і фронтенд мають спільні бізнес-сутності (`Tournament`, `Team`, `Match`, `TournamentBracket`, `StandingsRow`).
- `packages/shared` — **єдине джерело правди (Single Source of Truth)** для типів та локалізованих констант. Якщо в бекенді зміниться поле в `Match`, компілятор TypeScript одразу підсвітить це на фронтенді ще до запуску!
- `apps/api` — серверний додаток на **NestJS 11**.
- `apps/web` — клієнтський додаток на **Next.js 15**.

---

## 2. Як влаштований бекенд на NestJS (`apps/api`)

Запит проходить чіткий конвеєр (Request Lifecycle):

```text
HTTP Request
  → ValidationPipe (перевірка DTO через class-validator, відсіює зайві поля)
  → JwtAuthGuard (перевіряє Bearer JWT і кладе user у req.user)
  → RolesGuard (перевіряє @Roles('admin', 'coach'))
  → Controller (маршрутизація + Swagger декоратори)
  → Service (бізнес-логіка, звернення до Postgres або MemoryStore)
  → Pure Engines (bracket.engine.ts / standings.engine.ts — чисті алгоритми без побічних ефектів)
  → AllExceptionsFilter (єдиний JSON-формат помилок при винятках)
```

### Що варто вивчити в коді бекенду:
1. **Модульність і DI**: подивись `apps/api/src/app.module.ts` і `apps/api/src/tournaments/tournaments.module.ts`. Сервіси не створюються через `new`, а ін'єктуються NestJS-контейнером через `constructor(...)`.
2. **RBAC через метадані**: `apps/api/src/common/decorators/roles.decorator.ts` + `apps/api/src/common/guards/roles.guard.ts`. Декоратор записує потрібні ролі через `SetMetadata`, а `RolesGuard` зчитує їх через `Reflector`.
3. **Чисті доменні двигуни (Domain Engines)**:
   - `apps/api/src/tournaments/engines/bracket.engine.ts` — реалізує алгоритм **standard bracket seeding** (`[0,7], [3,4], [1,6], [2,5]`), побудову орієнтованого ациклічного графа матчів (`next_match_id`, `next_match_slot`) та автоматичне просування BYE-команд.
   - `apps/api/src/tournaments/engines/standings.engine.ts` — чистий функціональний розрахунок турнірної таблиці (очки, тайбрейкери, хронологічна форма останніх 5 ігор).
   - **Чому це круто?** Чисті функції без бази даних тестуються за мілісекунди і не мають прихованих багів!
4. **Автоматичне просування переможця**: подивись `MatchesService.updateResult()` в `apps/api/src/matches/matches.service.ts`. Коли адмін завершує матч плей-оф, сервіс визначає переможця (або перевіряє `winner_team_id` для пенальті) і записує його в `home_team_id` або `away_team_id` наступного матчу.

---

## 3. Як влаштований фронтенд на Next.js 15 + Redux Toolkit (`apps/web`)

### Next.js App Router
- **Файлова маршрутизація**:
  - `src/app/page.tsx` → `/` (дашборд)
  - `src/app/tournaments/page.tsx` → `/tournaments`
  - `src/app/tournaments/[id]/page.tsx` → динамічний маршрут конкретного турніру (сітка, таблиця, матчі, заявки)
  - `src/app/teams/[id]/page.tsx` → профіль клубу зі статистикою
- **Проксі без CORS**: `next.config.ts` містить `rewrites()`, які перенаправляють `/api/*` на NestJS API (`http://localhost:5000`).

### Архітектура Redux Toolkit (`src/store/`)
Стан поділено на **6 незалежних доменних слайсів**:
- `authSlice` — JWT-сесія, `loginUser`, `registerUser`, `restoreSession` (`/auth/me`), `logout`.
- `tournamentsSlice` — список турнірів, фільтри, завантаження зв'язки (`tournament + bracket + standings`), генерація сітки.
- `teamsSlice` — клуби, деталі клубу та синхронний список улюблених клубів (`favoriteIds`) із збереженням у `localStorage`.
- `matchesSlice` — матч-центр, фільтри, оновлення рахунку (`updateMatchResult`).
- `applicationsSlice` — подача та модерація заявок.
- `uiSlice` — глобальна система toast-сповіщень.

**Як іде потік даних (Unidirectional Data Flow):**
1. Користувач натискає кнопку (наприклад, зберігає рахунок у `MatchScoreModal`).
2. Компонент викликає `dispatch(updateMatchResult(...))`.
3. `createAsyncThunk` робить `PATCH /api/v1/matches/:id/result` через `apiFetch` (який автоматично додає `Authorization: Bearer <token>`).
4. Редюсер оновлює store, сторінка перезавантажує сітку (`fetchTournamentBundle`), і `TournamentBracketView` миттєво перемальовує переможця вже у півфіналі/фіналі + показує toast через `uiSlice`!

---

## 4. Піраміда тестування у проєкті

1. **Unit-тести (найшвидші, перевіряють алгоритми і сервіси ізольовано)**:
   - `apps/api/src/tournaments/engines/bracket.engine.spec.ts`
   - `apps/api/src/tournaments/engines/standings.engine.spec.ts`
   - `apps/api/src/auth/auth.service.spec.ts`
   - `apps/web/src/store/slices/*.spec.ts`
2. **Компонентні тести (Vitest + React Testing Library)**:
   - `apps/web/src/components/tournaments/TournamentBracket.spec.tsx`
   - `apps/web/src/components/tournaments/StandingsTable.spec.tsx`
3. **HTTP E2E інтеграційні тести (Jest + Supertest)**:
   - `apps/api/test/app.e2e-spec.ts` — підіймає справжній NestJS-застосунок і проганяє повний життєвий цикл: реєстрація/логін → перевірка 401/403 RBAC → створення турніру → заявки → генерація сітки → завершення півфіналів (включно з пенальті!) → перевірка авто-просування у фінал → коронація чемпіона!
