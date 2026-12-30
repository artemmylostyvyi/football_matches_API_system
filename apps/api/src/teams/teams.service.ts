import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { Match, Team, TeamDetail, TeamStats } from '@football/shared';
import { DatabaseService } from '../database/database.service';
import { MemoryStoreService } from '../database/memory-store.service';
import { CreateTeamDto } from './dto/create-team.dto';

@Injectable()
export class TeamsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly store: MemoryStoreService,
  ) {}

  async findAll(): Promise<{ items: Team[]; source: 'postgres' | 'memory' }> {
    if (await this.db.isPostgresReady()) {
      const result = await this.db.query<Team>(
        `SELECT t.*, u.email AS coach_email
         FROM teams t
         LEFT JOIN users u ON t.coach_id = u.id
         ORDER BY t.created_at DESC`,
      );
      return { items: result.rows, source: 'postgres' };
    }

    return {
      items: this.store.teams.map((t) => this.store.hydrateTeam(t)),
      source: 'memory',
    };
  }

  async findOne(id: number): Promise<TeamDetail> {
    let team: Team | null = null;
    let teamMatches: Match[] = [];

    if (await this.db.isPostgresReady()) {
      const res = await this.db.query<Team>(
        `SELECT t.*, u.email AS coach_email
         FROM teams t
         LEFT JOIN users u ON t.coach_id = u.id
         WHERE t.id = $1`,
        [id],
      );
      team = res.rows[0] ?? null;

      if (team) {
        const mRes = await this.db.query<Match>(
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
           WHERE m.home_team_id = $1 OR m.away_team_id = $1
           ORDER BY m.match_date DESC NULLS LAST`,
          [id],
        );
        teamMatches = mRes.rows;
      }
    } else {
      const raw = this.store.teams.find((t) => t.id === id);
      if (raw) {
        team = this.store.hydrateTeam(raw);
        teamMatches = this.store.matches
          .filter((m) => m.home_team_id === id || m.away_team_id === id)
          .map((m) => this.store.hydrateMatch(m));
      }
    }

    if (!team) {
      throw new NotFoundException(`Команду з ID ${id} не знайдено.`);
    }

    const stats = this.computeTeamStats(id, teamMatches);
    return {
      ...team,
      stats,
      recent_matches: teamMatches.slice(0, 10),
    };
  }

  async create(dto: CreateTeamDto, coachId: number): Promise<Team> {
    const trimmedName = dto.name.trim();
    const shortName =
      dto.short_name?.trim().toUpperCase() ||
      trimmedName
        .replace(/[^A-Za-zА-Яа-яІіЇїЄє0-9]/g, '')
        .slice(0, 3)
        .toUpperCase();
    const primaryColor = dto.primary_color?.trim() || '#2563EB';

    if (await this.db.isPostgresReady()) {
      const existing = await this.db.query<{ id: number }>(
        'SELECT id FROM teams WHERE LOWER(name) = LOWER($1)',
        [trimmedName],
      );
      if (existing.rows.length > 0) {
        throw new ConflictException('Команда з такою назвою вже існує.');
      }

      const result = await this.db.query<Team>(
        `INSERT INTO teams (name, short_name, city, primary_color, description, coach_id)
         VALUES ($1, $2, $3, $4, $5, $6)
         RETURNING *`,
        [
          trimmedName,
          shortName,
          dto.city?.trim() ?? null,
          primaryColor,
          dto.description?.trim() ?? null,
          coachId,
        ],
      );
      return result.rows[0];
    }

    const exists = this.store.teams.some(
      (t) => t.name.toLowerCase() === trimmedName.toLowerCase(),
    );
    if (exists) {
      throw new ConflictException('Команда з такою назвою вже існує.');
    }

    const created: Team = {
      id: this.store.getNextTeamId(),
      name: trimmedName,
      short_name: shortName,
      city: dto.city?.trim() ?? null,
      primary_color: primaryColor,
      description: dto.description?.trim() ?? null,
      coach_id: coachId,
      created_at: new Date().toISOString(),
    };
    this.store.teams.unshift(created);
    return this.store.hydrateTeam(created);
  }

  private computeTeamStats(teamId: number, matches: Match[]): TeamStats {
    let played = 0;
    let won = 0;
    let drawn = 0;
    let lost = 0;
    let goalsFor = 0;
    let goalsAgainst = 0;

    for (const m of matches) {
      if (m.status !== 'finished') continue;
      if (m.home_team_id === null || m.away_team_id === null) continue;

      const isHome = m.home_team_id === teamId;
      const scored = isHome ? m.home_score : m.away_score;
      const conceded = isHome ? m.away_score : m.home_score;

      played += 1;
      goalsFor += scored;
      goalsAgainst += conceded;

      if (scored > conceded) won += 1;
      else if (scored < conceded) lost += 1;
      else drawn += 1;
    }

    return {
      played,
      won,
      drawn,
      lost,
      goals_for: goalsFor,
      goals_against: goalsAgainst,
      goal_difference: goalsFor - goalsAgainst,
      win_rate: played > 0 ? Math.round((won / played) * 100) : 0,
    };
  }
}
