import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import type {
  Application,
  Match,
  Team,
  Tournament,
  UserRole,
} from '@football/shared';

export interface StoredUser {
  id: number;
  email: string;
  password_hash: string;
  role: UserRole;
  created_at: string;
}

/**
 * Повнофункціональне in-memory сховище для роботи без запущеного PostgreSQL
 * та швидких інтеграційних/E2E тестів. Містить реалістичні українські клуби,
 * активну сітку Кубка України, турнірну таблицю Прем'єр-Ліги та відкритий Зимовий Кубок.
 */
@Injectable()
export class MemoryStoreService {
  users: StoredUser[] = [];
  tournaments: Tournament[] = [];
  teams: Team[] = [];
  applications: Application[] = [];
  matches: Match[] = [];

  private nextUserId = 1;
  private nextTournamentId = 1;
  private nextTeamId = 1;
  private nextApplicationId = 1;
  private nextMatchId = 1;

  constructor() {
    this.reset();
  }

  getNextUserId(): number {
    return this.nextUserId++;
  }

  getNextTournamentId(): number {
    return this.nextTournamentId++;
  }

  getNextTeamId(): number {
    return this.nextTeamId++;
  }

  getNextApplicationId(): number {
    return this.nextApplicationId++;
  }

  getNextMatchId(): number {
    return this.nextMatchId++;
  }

  reset(): void {
    const now = '2026-04-01T10:00:00.000Z';

    // Попередньо хешовані паролі для демо-акаунтів (admin123, coach123, fan123)
    const adminHash = bcrypt.hashSync('admin123', 8);
    const coachHash = bcrypt.hashSync('coach123', 8);
    const fanHash = bcrypt.hashSync('fan123', 8);

    this.users = [
      { id: 1, email: 'admin@example.com', password_hash: adminHash, role: 'admin', created_at: now },
      { id: 2, email: 'coach@example.com', password_hash: coachHash, role: 'coach', created_at: now },
      { id: 3, email: 'fan@example.com', password_hash: fanHash, role: 'fan', created_at: now },
    ];
    this.nextUserId = 4;

    this.teams = [
      {
        id: 1,
        name: 'Динамо Київ',
        short_name: 'DYN',
        city: 'Київ',
        primary_color: '#1D4ED8',
        description: 'Найтитулованіший клуб України, швидкі фланги та високий пресинг.',
        coach_id: 2,
        created_at: now,
      },
      {
        id: 2,
        name: 'Шахтар Донецьк',
        short_name: 'SHK',
        city: 'Донецьк',
        primary_color: '#EA580C',
        description: 'Технічний комбінаційний футбол із контролем мʼяча.',
        coach_id: 2,
        created_at: now,
      },
      {
        id: 3,
        name: 'Полісся Житомир',
        short_name: 'POL',
        city: 'Житомир',
        primary_color: '#15803D',
        description: 'Амбітна команда з потужною фізичною підготовкою.',
        coach_id: 2,
        created_at: now,
      },
      {
        id: 4,
        name: 'Кривбас',
        short_name: 'KRV',
        city: 'Кривий Ріг',
        primary_color: '#DC2626',
        description: 'Агресивний стиль гри та надійна лінія оборони.',
        coach_id: 1,
        created_at: now,
      },
      {
        id: 5,
        name: 'Карпати Львів',
        short_name: 'KAR',
        city: 'Львів',
        primary_color: '#059669',
        description: 'Легендарний клуб Заходу України з бойовим характером.',
        coach_id: 2,
        created_at: now,
      },
      {
        id: 6,
        name: 'Зоря Луганськ',
        short_name: 'ZOR',
        city: 'Луганськ',
        primary_color: '#334155',
        description: 'Дисциплінована гра на контратаках і небезпечні стандарти.',
        coach_id: 1,
        created_at: now,
      },
      {
        id: 7,
        name: 'Олександрія',
        short_name: 'OLX',
        city: 'Олександрія',
        primary_color: '#CA8A04',
        description: 'Злагоджений командний футбол та міцний центр поля.',
        coach_id: 2,
        created_at: now,
      },
      {
        id: 8,
        name: 'Рух Львів',
        short_name: 'RUK',
        city: 'Львів',
        primary_color: '#D97706',
        description: 'Молодий динамічний склад із вихованців академії.',
        coach_id: 2,
        created_at: now,
      },
    ];
    this.nextTeamId = 9;

    this.tournaments = [
      {
        id: 1,
        name: 'Кубок України 2026',
        description:
          'Головний кубковий турнір на вибування серед 8 найсильніших клубів. Автоматичне просування переможців по сітці.',
        format: 'knockout',
        max_teams: 8,
        start_date: '2026-04-10',
        end_date: '2026-05-30',
        created_by: 1,
        created_at: now,
      },
      {
        id: 2,
        name: 'Премʼєр-Ліга 2026',
        description:
          'Регулярний чемпіонат із турнірною таблицею, підрахунком очок, різниці мʼячів та поточної форми команд.',
        format: 'league',
        max_teams: 6,
        start_date: '2026-03-01',
        end_date: '2026-06-20',
        created_by: 1,
        created_at: now,
      },
      {
        id: 3,
        name: 'Зимовий Суперкубок 2026',
        description:
          'Швидкий міні-турнір на 4 команди — заявки схвалені, готовий до генерації сітки плей-оф одним кліком!',
        format: 'knockout',
        max_teams: 4,
        start_date: '2026-06-05',
        end_date: '2026-06-25',
        created_by: 2,
        created_at: now,
      },
    ];
    this.nextTournamentId = 4;

    this.applications = [
      // Кубок України (8 схвалених команд)
      { id: 1, tournament_id: 1, team_id: 1, status: 'approved', created_at: now },
      { id: 2, tournament_id: 1, team_id: 2, status: 'approved', created_at: now },
      { id: 3, tournament_id: 1, team_id: 3, status: 'approved', created_at: now },
      { id: 4, tournament_id: 1, team_id: 4, status: 'approved', created_at: now },
      { id: 5, tournament_id: 1, team_id: 5, status: 'approved', created_at: now },
      { id: 6, tournament_id: 1, team_id: 6, status: 'approved', created_at: now },
      { id: 7, tournament_id: 1, team_id: 7, status: 'approved', created_at: now },
      { id: 8, tournament_id: 1, team_id: 8, status: 'approved', created_at: now },
      // Прем'єр-Ліга (6 схвалених команд)
      { id: 9, tournament_id: 2, team_id: 1, status: 'approved', created_at: now },
      { id: 10, tournament_id: 2, team_id: 2, status: 'approved', created_at: now },
      { id: 11, tournament_id: 2, team_id: 3, status: 'approved', created_at: now },
      { id: 12, tournament_id: 2, team_id: 4, status: 'approved', created_at: now },
      { id: 13, tournament_id: 2, team_id: 5, status: 'approved', created_at: now },
      { id: 14, tournament_id: 2, team_id: 6, status: 'approved', created_at: now },
      // Зимовий Суперкубок (4 схвалені + 2 на розгляді)
      { id: 15, tournament_id: 3, team_id: 1, status: 'approved', created_at: now },
      { id: 16, tournament_id: 3, team_id: 2, status: 'approved', created_at: now },
      { id: 17, tournament_id: 3, team_id: 3, status: 'approved', created_at: now },
      { id: 18, tournament_id: 3, team_id: 5, status: 'approved', created_at: now },
      { id: 19, tournament_id: 3, team_id: 7, status: 'pending', created_at: now },
      { id: 20, tournament_id: 3, team_id: 8, status: 'pending', created_at: now },
    ];
    this.nextApplicationId = 21;

    // Сітка Кубка України (ID 1..7):
    // 1/4 фіналу: #1 (DYN 3-1 RUK, finished), #2 (KRV 1-2 KAR, finished),
    //             #3 (SHK 2-0 OLX, finished), #4 (POL 1-1 ZOR, LIVE!)
    // Півфінали:  #5 (DYN vs KAR, scheduled), #6 (SHK vs TBD, scheduled)
    // Фінал:      #7 (TBD vs TBD, scheduled)
    this.matches = [
      {
        id: 1,
        tournament_id: 1,
        home_team_id: 1,
        away_team_id: 8,
        match_date: '2026-04-12T16:00:00.000Z',
        status: 'finished',
        home_score: 3,
        away_score: 1,
        stage: 'quarterfinal',
        round: 1,
        bracket_slot: 1,
        next_match_id: 5,
        next_match_slot: 'home',
        winner_team_id: 1,
        created_at: now,
      },
      {
        id: 2,
        tournament_id: 1,
        home_team_id: 4,
        away_team_id: 5,
        match_date: '2026-04-12T18:30:00.000Z',
        status: 'finished',
        home_score: 1,
        away_score: 2,
        stage: 'quarterfinal',
        round: 1,
        bracket_slot: 2,
        next_match_id: 5,
        next_match_slot: 'away',
        winner_team_id: 5,
        created_at: now,
      },
      {
        id: 3,
        tournament_id: 1,
        home_team_id: 2,
        away_team_id: 7,
        match_date: '2026-04-13T16:00:00.000Z',
        status: 'finished',
        home_score: 2,
        away_score: 0,
        stage: 'quarterfinal',
        round: 1,
        bracket_slot: 3,
        next_match_id: 6,
        next_match_slot: 'home',
        winner_team_id: 2,
        created_at: now,
      },
      {
        id: 4,
        tournament_id: 1,
        home_team_id: 3,
        away_team_id: 6,
        match_date: '2026-04-13T18:30:00.000Z',
        status: 'in_progress',
        home_score: 2,
        away_score: 1,
        stage: 'quarterfinal',
        round: 1,
        bracket_slot: 4,
        next_match_id: 6,
        next_match_slot: 'away',
        winner_team_id: null,
        created_at: now,
      },
      {
        id: 5,
        tournament_id: 1,
        home_team_id: 1,
        away_team_id: 5,
        match_date: '2026-05-02T17:00:00.000Z',
        status: 'scheduled',
        home_score: 0,
        away_score: 0,
        stage: 'semifinal',
        round: 2,
        bracket_slot: 1,
        next_match_id: 7,
        next_match_slot: 'home',
        winner_team_id: null,
        created_at: now,
      },
      {
        id: 6,
        tournament_id: 1,
        home_team_id: 2,
        away_team_id: null,
        match_date: '2026-05-03T17:00:00.000Z',
        status: 'scheduled',
        home_score: 0,
        away_score: 0,
        stage: 'semifinal',
        round: 2,
        bracket_slot: 2,
        next_match_id: 7,
        next_match_slot: 'away',
        winner_team_id: null,
        created_at: now,
      },
      {
        id: 7,
        tournament_id: 1,
        home_team_id: null,
        away_team_id: null,
        match_date: '2026-05-24T18:00:00.000Z',
        status: 'scheduled',
        home_score: 0,
        away_score: 0,
        stage: 'final',
        round: 3,
        bracket_slot: 1,
        next_match_id: null,
        next_match_slot: null,
        winner_team_id: null,
        created_at: now,
      },

      // Прем'єр-Ліга (матчі для турнірної таблиці)
      {
        id: 8,
        tournament_id: 2,
        home_team_id: 1,
        away_team_id: 2,
        match_date: '2026-03-08T17:00:00.000Z',
        status: 'finished',
        home_score: 2,
        away_score: 1,
        stage: 'group',
        round: null,
        bracket_slot: null,
        next_match_id: null,
        next_match_slot: null,
        winner_team_id: 1,
        created_at: now,
      },
      {
        id: 9,
        tournament_id: 2,
        home_team_id: 3,
        away_team_id: 4,
        match_date: '2026-03-09T15:00:00.000Z',
        status: 'finished',
        home_score: 1,
        away_score: 1,
        stage: 'group',
        round: null,
        bracket_slot: null,
        next_match_id: null,
        next_match_slot: null,
        winner_team_id: null,
        created_at: now,
      },
      {
        id: 10,
        tournament_id: 2,
        home_team_id: 5,
        away_team_id: 6,
        match_date: '2026-03-10T16:00:00.000Z',
        status: 'finished',
        home_score: 3,
        away_score: 0,
        stage: 'group',
        round: null,
        bracket_slot: null,
        next_match_id: null,
        next_match_slot: null,
        winner_team_id: 5,
        created_at: now,
      },
      {
        id: 11,
        tournament_id: 2,
        home_team_id: 2,
        away_team_id: 3,
        match_date: '2026-03-15T17:00:00.000Z',
        status: 'finished',
        home_score: 3,
        away_score: 1,
        stage: 'group',
        round: null,
        bracket_slot: null,
        next_match_id: null,
        next_match_slot: null,
        winner_team_id: 2,
        created_at: now,
      },
      {
        id: 12,
        tournament_id: 2,
        home_team_id: 4,
        away_team_id: 5,
        match_date: '2026-03-16T15:00:00.000Z',
        status: 'finished',
        home_score: 0,
        away_score: 2,
        stage: 'group',
        round: null,
        bracket_slot: null,
        next_match_id: null,
        next_match_slot: null,
        winner_team_id: 5,
        created_at: now,
      },
      {
        id: 13,
        tournament_id: 2,
        home_team_id: 6,
        away_team_id: 1,
        match_date: '2026-03-17T18:00:00.000Z',
        status: 'finished',
        home_score: 1,
        away_score: 2,
        stage: 'group',
        round: null,
        bracket_slot: null,
        next_match_id: null,
        next_match_slot: null,
        winner_team_id: 1,
        created_at: now,
      },
      {
        id: 14,
        tournament_id: 2,
        home_team_id: 1,
        away_team_id: 5,
        match_date: '2026-03-22T18:00:00.000Z',
        status: 'finished',
        home_score: 2,
        away_score: 2,
        stage: 'group',
        round: null,
        bracket_slot: null,
        next_match_id: null,
        next_match_slot: null,
        winner_team_id: null,
        created_at: now,
      },
      {
        id: 15,
        tournament_id: 2,
        home_team_id: 2,
        away_team_id: 4,
        match_date: '2026-03-23T17:00:00.000Z',
        status: 'finished',
        home_score: 4,
        away_score: 1,
        stage: 'group',
        round: null,
        bracket_slot: null,
        next_match_id: null,
        next_match_slot: null,
        winner_team_id: 2,
        created_at: now,
      },
      {
        id: 16,
        tournament_id: 2,
        home_team_id: 3,
        away_team_id: 6,
        match_date: '2026-03-24T16:00:00.000Z',
        status: 'finished',
        home_score: 2,
        away_score: 0,
        stage: 'group',
        round: null,
        bracket_slot: null,
        next_match_id: null,
        next_match_slot: null,
        winner_team_id: 3,
        created_at: now,
      },
      {
        id: 17,
        tournament_id: 2,
        home_team_id: 2,
        away_team_id: 5,
        match_date: '2026-04-20T18:00:00.000Z',
        status: 'scheduled',
        home_score: 0,
        away_score: 0,
        stage: 'group',
        round: null,
        bracket_slot: null,
        next_match_id: null,
        next_match_slot: null,
        winner_team_id: null,
        created_at: now,
      },
    ];
    this.nextMatchId = 18;
  }

  /**
   * Збагачує об'єкт матчу іменами та кольорами команд і назвою турніру.
   */
  hydrateMatch(match: Match): Match {
    const tournament = this.tournaments.find((t) => t.id === match.tournament_id);
    const home = match.home_team_id ? this.teams.find((t) => t.id === match.home_team_id) : null;
    const away = match.away_team_id ? this.teams.find((t) => t.id === match.away_team_id) : null;

    return {
      ...match,
      tournament_name: tournament?.name,
      home_team_name: home?.name ?? null,
      home_team_short_name: home?.short_name ?? null,
      home_team_color: home?.primary_color ?? null,
      away_team_name: away?.name ?? null,
      away_team_short_name: away?.short_name ?? null,
      away_team_color: away?.primary_color ?? null,
    };
  }

  hydrateApplication(app: Application): Application {
    const tournament = this.tournaments.find((t) => t.id === app.tournament_id);
    const team = this.teams.find((t) => t.id === app.team_id);
    const coach = team?.coach_id ? this.users.find((u) => u.id === team.coach_id) : null;

    return {
      ...app,
      tournament_name: tournament?.name,
      team_name: team?.name,
      team_short_name: team?.short_name,
      team_primary_color: team?.primary_color,
      coach_email: coach?.email ?? null,
    };
  }

  hydrateTeam(team: Team): Team {
    const coach = team.coach_id ? this.users.find((u) => u.id === team.coach_id) : null;
    return {
      ...team,
      coach_email: coach?.email ?? null,
    };
  }

  hydrateTournament(tournament: Tournament): Tournament {
    const creator = tournament.created_by
      ? this.users.find((u) => u.id === tournament.created_by)
      : null;
    const approvedCount = this.applications.filter(
      (a) => a.tournament_id === tournament.id && a.status === 'approved',
    ).length;
    const matchesCount = this.matches.filter((m) => m.tournament_id === tournament.id).length;

    return {
      ...tournament,
      creator_email: creator?.email ?? null,
      approved_teams_count: approvedCount,
      matches_count: matchesCount,
    };
  }
}
