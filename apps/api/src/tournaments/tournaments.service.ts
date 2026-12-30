import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import type {
  Match,
  StandingsRow,
  Team,
  Tournament,
  TournamentBracket,
  TournamentFormat,
} from '@football/shared';
import { DatabaseService } from '../database/database.service';
import { MemoryStoreService } from '../database/memory-store.service';
import { CreateTournamentDto } from './dto/create-tournament.dto';
import { GenerateBracketDto } from './dto/generate-bracket.dto';
import { buildTournamentBracketView, generateBracketBlueprint } from './engines/bracket.engine';
import { calculateStandings } from './engines/standings.engine';

@Injectable()
export class TournamentsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly store: MemoryStoreService,
  ) {}

  async findAll(filters?: {
    search?: string;
    format?: TournamentFormat;
  }): Promise<{ items: Tournament[]; source: 'postgres' | 'memory' }> {
    if (await this.db.isPostgresReady()) {
      const conditions: string[] = [];
      const params: unknown[] = [];

      if (filters?.format) {
        params.push(filters.format);
        conditions.push(`t.format = $${params.length}`);
      }
      if (filters?.search) {
        params.push(`%${filters.search.trim()}%`);
        conditions.push(`(t.name ILIKE $${params.length} OR t.description ILIKE $${params.length})`);
      }

      const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const result = await this.db.query<Tournament>(
        `SELECT t.*,
                u.email AS creator_email,
                (SELECT COUNT(*)::int FROM applications a WHERE a.tournament_id = t.id AND a.status = 'approved') AS approved_teams_count,
                (SELECT COUNT(*)::int FROM matches m WHERE m.tournament_id = t.id) AS matches_count
         FROM tournaments t
         LEFT JOIN users u ON t.created_by = u.id
         ${where}
         ORDER BY t.created_at DESC`,
        params,
      );
      return { items: result.rows, source: 'postgres' };
    }

    let items = this.store.tournaments.map((t) => this.store.hydrateTournament(t));
    if (filters?.format) {
      items = items.filter((t) => t.format === filters.format);
    }
    if (filters?.search) {
      const q = filters.search.trim().toLowerCase();
      items = items.filter(
        (t) =>
          t.name.toLowerCase().includes(q) || (t.description ?? '').toLowerCase().includes(q),
      );
    }
    return { items, source: 'memory' };
  }

  async findOne(id: number): Promise<Tournament> {
    if (await this.db.isPostgresReady()) {
      const result = await this.db.query<Tournament>(
        `SELECT t.*,
                u.email AS creator_email,
                (SELECT COUNT(*)::int FROM applications a WHERE a.tournament_id = t.id AND a.status = 'approved') AS approved_teams_count,
                (SELECT COUNT(*)::int FROM matches m WHERE m.tournament_id = t.id) AS matches_count
         FROM tournaments t
         LEFT JOIN users u ON t.created_by = u.id
         WHERE t.id = $1`,
        [id],
      );
      if (!result.rows[0]) {
        throw new NotFoundException(`Турнір з ID ${id} не знайдено.`);
      }
      return result.rows[0];
    }

    const found = this.store.tournaments.find((t) => t.id === id);
    if (!found) {
      throw new NotFoundException(`Турнір з ID ${id} не знайдено.`);
    }
    return this.store.hydrateTournament(found);
  }

  async create(dto: CreateTournamentDto, userId: number): Promise<Tournament> {
    const format: TournamentFormat = dto.format ?? 'knockout';
    const maxTeams = dto.max_teams ?? 8;

    if (await this.db.isPostgresReady()) {
      const result = await this.db.query<Tournament>(
        `INSERT INTO tournaments (name, description, format, max_teams, start_date, end_date, created_by)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [
          dto.name.trim(),
          dto.description?.trim() ?? null,
          format,
          maxTeams,
          dto.start_date ?? null,
          dto.end_date ?? null,
          userId,
        ],
      );
      return this.findOne(result.rows[0].id);
    }

    const created: Tournament = {
      id: this.store.getNextTournamentId(),
      name: dto.name.trim(),
      description: dto.description?.trim() ?? null,
      format,
      max_teams: maxTeams,
      start_date: dto.start_date ?? null,
      end_date: dto.end_date ?? null,
      created_by: userId,
      created_at: new Date().toISOString(),
    };
    this.store.tournaments.unshift(created);
    return this.store.hydrateTournament(created);
  }

  async getTournamentMatches(tournamentId: number): Promise<Match[]> {
    await this.findOne(tournamentId);

    if (await this.db.isPostgresReady()) {
      const result = await this.db.query<Match>(
        `SELECT m.*,
                tour.name AS tournament_name,
                ht.name AS home_team_name,
                ht.short_name AS home_team_short_name,
                ht.primary_color AS home_team_color,
                at.name AS away_team_name,
                at.short_name AS away_team_short_name,
                at.primary_color AS away_team_color
         FROM matches m
         LEFT JOIN tournaments tour ON m.tournament_id = tour.id
         LEFT JOIN teams ht ON m.home_team_id = ht.id
         LEFT JOIN teams at ON m.away_team_id = at.id
         WHERE m.tournament_id = $1
         ORDER BY m.round ASC NULLS LAST, m.bracket_slot ASC NULLS LAST, m.match_date ASC NULLS LAST`,
        [tournamentId],
      );
      return result.rows;
    }

    return this.store.matches
      .filter((m) => m.tournament_id === tournamentId)
      .map((m) => this.store.hydrateMatch(m));
  }

  async getBracket(tournamentId: number): Promise<TournamentBracket> {
    const tournament = await this.findOne(tournamentId);
    const matches = await this.getTournamentMatches(tournamentId);

    let teams: Team[];
    if (await this.db.isPostgresReady()) {
      const teamsRes = await this.db.query<Team>('SELECT * FROM teams');
      teams = teamsRes.rows;
    } else {
      teams = this.store.teams;
    }

    return buildTournamentBracketView(tournament, matches, teams);
  }

  async generateBracket(
    tournamentId: number,
    dto: GenerateBracketDto,
  ): Promise<TournamentBracket> {
    const tournament = await this.findOne(tournamentId);
    const existingMatches = await this.getTournamentMatches(tournamentId);
    const existingKnockout = existingMatches.filter((m) => m.round !== null);

    if (existingKnockout.length > 0 && !dto.force) {
      throw new ConflictException(
        'Сітка плей-оф для цього турніру вже згенерована. Передайте force: true для перегенерації.',
      );
    }

    let teamIds = dto.team_ids;
    if (!teamIds || teamIds.length === 0) {
      if (await this.db.isPostgresReady()) {
        const appRes = await this.db.query<{ team_id: number }>(
          `SELECT team_id FROM applications
           WHERE tournament_id = $1 AND status = 'approved'
           ORDER BY created_at ASC`,
          [tournamentId],
        );
        teamIds = appRes.rows.map((r) => r.team_id);
      } else {
        teamIds = this.store.applications
          .filter((a) => a.tournament_id === tournamentId && a.status === 'approved')
          .map((a) => a.team_id);
      }
    }

    // Прибираємо дублікати
    const uniqueTeamIds = Array.from(new Set(teamIds));
    if (uniqueTeamIds.length < 2) {
      throw new BadRequestException(
        'Для генерації сітки потрібно щонайменше 2 схвалені команди у турнірі.',
      );
    }

    let blueprint;
    try {
      blueprint = generateBracketBlueprint(
        tournamentId,
        uniqueTeamIds,
        tournament.start_date ?? new Date().toISOString(),
      );
    } catch (err) {
      throw new BadRequestException(err instanceof Error ? err.message : 'Помилка генерації сітки');
    }

    if (await this.db.isPostgresReady()) {
      if (existingKnockout.length > 0) {
        await this.db.query(
          'DELETE FROM matches WHERE tournament_id = $1 AND round IS NOT NULL',
          [tournamentId],
        );
      }

      // Вставляємо від фіналу назад до 1-го раунду, щоб мати реальні next_match_id
      const tempToRealId = new Map<number, number>();
      const reversed = [...blueprint].sort((a, b) => b.round - a.round);

      for (const item of reversed) {
        const realNextId = item.next_temp_match_id
          ? (tempToRealId.get(item.next_temp_match_id) ?? null)
          : null;

        const inserted = await this.db.query<{ id: number }>(
          `INSERT INTO matches (
             tournament_id, home_team_id, away_team_id, match_date, status,
             home_score, away_score, stage, round, bracket_slot,
             next_match_id, next_match_slot, winner_team_id
           )
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
           RETURNING id`,
          [
            item.tournament_id,
            item.home_team_id,
            item.away_team_id,
            item.match_date,
            item.status,
            item.home_score,
            item.away_score,
            item.stage,
            item.round,
            item.bracket_slot,
            realNextId,
            item.next_match_slot,
            item.winner_team_id,
          ],
        );
        tempToRealId.set(item.tempId, inserted.rows[0].id);
      }
    } else {
      if (existingKnockout.length > 0) {
        this.store.matches = this.store.matches.filter(
          (m) => !(m.tournament_id === tournamentId && m.round !== null),
        );
      }

      const tempToRealId = new Map<number, number>();
      for (const item of blueprint) {
        tempToRealId.set(item.tempId, this.store.getNextMatchId());
      }

      const now = new Date().toISOString();
      for (const item of blueprint) {
        const realId = tempToRealId.get(item.tempId)!;
        const realNextId = item.next_temp_match_id
          ? (tempToRealId.get(item.next_temp_match_id) ?? null)
          : null;

        this.store.matches.push({
          id: realId,
          tournament_id: item.tournament_id,
          home_team_id: item.home_team_id,
          away_team_id: item.away_team_id,
          match_date: item.match_date,
          status: item.status,
          home_score: item.home_score,
          away_score: item.away_score,
          stage: item.stage,
          round: item.round,
          bracket_slot: item.bracket_slot,
          next_match_id: realNextId,
          next_match_slot: item.next_match_slot,
          winner_team_id: item.winner_team_id,
          created_at: now,
        });
      }
    }

    return this.getBracket(tournamentId);
  }

  async getStandings(tournamentId: number): Promise<StandingsRow[]> {
    await this.findOne(tournamentId);
    const matches = await this.getTournamentMatches(tournamentId);

    let participantTeams: Team[];
    if (await this.db.isPostgresReady()) {
      const res = await this.db.query<Team>(
        `SELECT DISTINCT t.*
         FROM teams t
         WHERE t.id IN (
           SELECT team_id FROM applications WHERE tournament_id = $1 AND status = 'approved'
           UNION
           SELECT home_team_id FROM matches WHERE tournament_id = $1 AND home_team_id IS NOT NULL
           UNION
           SELECT away_team_id FROM matches WHERE tournament_id = $1 AND away_team_id IS NOT NULL
         )`,
        [tournamentId],
      );
      participantTeams = res.rows;
    } else {
      const teamIds = new Set<number>();
      for (const app of this.store.applications) {
        if (app.tournament_id === tournamentId && app.status === 'approved') {
          teamIds.add(app.team_id);
        }
      }
      for (const m of matches) {
        if (m.home_team_id) teamIds.add(m.home_team_id);
        if (m.away_team_id) teamIds.add(m.away_team_id);
      }
      participantTeams = this.store.teams.filter((t) => teamIds.has(t.id));
    }

    return calculateStandings(participantTeams, matches);
  }
}
