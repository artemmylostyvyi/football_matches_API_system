import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import type { Match, MatchStatus } from '@football/shared';
import { DatabaseService } from '../database/database.service';
import { MemoryStoreService } from '../database/memory-store.service';
import { CreateMatchDto } from './dto/create-match.dto';
import { UpdateMatchResultDto } from './dto/update-match-result.dto';
import { resolveKnockoutWinner } from '../tournaments/engines/bracket.engine';

@Injectable()
export class MatchesService {
  constructor(
    private readonly db: DatabaseService,
    private readonly store: MemoryStoreService,
  ) {}

  async findAll(filters?: {
    tournamentId?: number;
    status?: MatchStatus;
  }): Promise<{ items: Match[]; source: 'postgres' | 'memory' }> {
    if (await this.db.isPostgresReady()) {
      const conditions: string[] = [];
      const params: unknown[] = [];

      if (filters?.tournamentId) {
        params.push(filters.tournamentId);
        conditions.push(`m.tournament_id = $${params.length}`);
      }
      if (filters?.status) {
        params.push(filters.status);
        conditions.push(`m.status = $${params.length}`);
      }

      const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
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
         ${where}
         ORDER BY m.match_date ASC NULLS LAST`,
        params,
      );
      return { items: result.rows, source: 'postgres' };
    }

    let items = this.store.matches.map((m) => this.store.hydrateMatch(m));
    if (filters?.tournamentId) {
      items = items.filter((m) => m.tournament_id === filters.tournamentId);
    }
    if (filters?.status) {
      items = items.filter((m) => m.status === filters.status);
    }
    return { items, source: 'memory' };
  }

  async findOne(id: number): Promise<Match> {
    if (await this.db.isPostgresReady()) {
      const res = await this.db.query<Match>(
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
         WHERE m.id = $1`,
        [id],
      );
      if (!res.rows[0]) throw new NotFoundException(`Матч з ID ${id} не знайдено.`);
      return res.rows[0];
    }

    const found = this.store.matches.find((m) => m.id === id);
    if (!found) throw new NotFoundException(`Матч з ID ${id} не знайдено.`);
    return this.store.hydrateMatch(found);
  }

  async create(dto: CreateMatchDto): Promise<Match> {
    if (dto.home_team_id === dto.away_team_id) {
      throw new BadRequestException('Команда не може грати сама проти себе.');
    }

    if (await this.db.isPostgresReady()) {
      const tRes = await this.db.query('SELECT id FROM tournaments WHERE id = $1', [
        dto.tournament_id,
      ]);
      if (tRes.rows.length === 0) throw new NotFoundException('Турнір не знайдено.');

      const homeRes = await this.db.query('SELECT id FROM teams WHERE id = $1', [
        dto.home_team_id,
      ]);
      if (homeRes.rows.length === 0) throw new NotFoundException('Домашню команду не знайдено.');

      const awayRes = await this.db.query('SELECT id FROM teams WHERE id = $1', [
        dto.away_team_id,
      ]);
      if (awayRes.rows.length === 0) throw new NotFoundException('Виїзну команду не знайдено.');

      const inserted = await this.db.query<{ id: number }>(
        `INSERT INTO matches (tournament_id, home_team_id, away_team_id, match_date, stage)
         VALUES ($1, $2, $3, $4, 'group')
         RETURNING id`,
        [dto.tournament_id, dto.home_team_id, dto.away_team_id, dto.match_date ?? null],
      );
      return this.findOne(inserted.rows[0].id);
    }

    if (!this.store.tournaments.some((t) => t.id === dto.tournament_id)) {
      throw new NotFoundException('Турнір не знайдено.');
    }
    if (!this.store.teams.some((t) => t.id === dto.home_team_id)) {
      throw new NotFoundException('Домашню команду не знайдено.');
    }
    if (!this.store.teams.some((t) => t.id === dto.away_team_id)) {
      throw new NotFoundException('Виїзну команду не знайдено.');
    }

    const created: Match = {
      id: this.store.getNextMatchId(),
      tournament_id: dto.tournament_id,
      home_team_id: dto.home_team_id,
      away_team_id: dto.away_team_id,
      match_date: dto.match_date ?? new Date().toISOString(),
      status: 'scheduled',
      home_score: 0,
      away_score: 0,
      stage: 'group',
      round: null,
      bracket_slot: null,
      next_match_id: null,
      next_match_slot: null,
      winner_team_id: null,
      created_at: new Date().toISOString(),
    };
    this.store.matches.push(created);
    return this.store.hydrateMatch(created);
  }

  /**
   * Оновлює рахунок та статус матчу.
   * Якщо матч належить до сітки плей-оф і переходить у статус 'finished',
   * переможець автоматично просувається в слот наступного раунду (next_match_id).
   */
  async updateResult(
    id: number,
    dto: UpdateMatchResultDto,
  ): Promise<{ match: Match; advancedToMatchId: number | null }> {
    const existing = await this.findOne(id);
    const nextHomeScore = dto.home_score ?? existing.home_score;
    const nextAwayScore = dto.away_score ?? existing.away_score;
    const nextStatus: MatchStatus = dto.status ?? existing.status;

    const isKnockout = existing.round !== null;
    let winnerTeamId: number | null = existing.winner_team_id;

    if (nextStatus === 'finished') {
      if (isKnockout) {
        try {
          winnerTeamId = resolveKnockoutWinner(
            existing.home_team_id,
            existing.away_team_id,
            nextHomeScore,
            nextAwayScore,
            dto.winner_team_id,
          );
        } catch (err) {
          throw new BadRequestException(err instanceof Error ? err.message : 'Некоректний результат');
        }
      } else {
        if (nextHomeScore > nextAwayScore) winnerTeamId = existing.home_team_id;
        else if (nextAwayScore > nextHomeScore) winnerTeamId = existing.away_team_id;
        else winnerTeamId = null;
      }
    } else {
      winnerTeamId = null;
    }

    let advancedToMatchId: number | null = null;

    if (await this.db.isPostgresReady()) {
      await this.db.query(
        `UPDATE matches
         SET home_score = $1, away_score = $2, status = $3, winner_team_id = $4
         WHERE id = $5`,
        [nextHomeScore, nextAwayScore, nextStatus, winnerTeamId, id],
      );

      if (
        nextStatus === 'finished' &&
        winnerTeamId !== null &&
        existing.next_match_id &&
        existing.next_match_slot
      ) {
        const column = existing.next_match_slot === 'home' ? 'home_team_id' : 'away_team_id';
        await this.db.query(`UPDATE matches SET ${column} = $1 WHERE id = $2`, [
          winnerTeamId,
          existing.next_match_id,
        ]);
        advancedToMatchId = existing.next_match_id;
      }

      const updated = await this.findOne(id);
      return { match: updated, advancedToMatchId };
    }

    const raw = this.store.matches.find((m) => m.id === id);
    if (!raw) throw new NotFoundException(`Матч з ID ${id} не знайдено.`);

    raw.home_score = nextHomeScore;
    raw.away_score = nextAwayScore;
    raw.status = nextStatus;
    raw.winner_team_id = winnerTeamId;

    if (
      nextStatus === 'finished' &&
      winnerTeamId !== null &&
      raw.next_match_id &&
      raw.next_match_slot
    ) {
      const nextMatch = this.store.matches.find((m) => m.id === raw.next_match_id);
      if (nextMatch) {
        if (raw.next_match_slot === 'home') {
          nextMatch.home_team_id = winnerTeamId;
        } else {
          nextMatch.away_team_id = winnerTeamId;
        }
        advancedToMatchId = nextMatch.id;
      }
    }

    return { match: this.store.hydrateMatch(raw), advancedToMatchId };
  }
}
