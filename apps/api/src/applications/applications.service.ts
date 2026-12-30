import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import type { Application, ApplicationStatus } from '@football/shared';
import { DatabaseService } from '../database/database.service';
import { MemoryStoreService } from '../database/memory-store.service';
import { CreateApplicationDto } from './dto/create-application.dto';

@Injectable()
export class ApplicationsService {
  constructor(
    private readonly db: DatabaseService,
    private readonly store: MemoryStoreService,
  ) {}

  async findAll(filters?: {
    tournamentId?: number;
    status?: ApplicationStatus;
  }): Promise<{ items: Application[]; source: 'postgres' | 'memory' }> {
    if (await this.db.isPostgresReady()) {
      const conditions: string[] = [];
      const params: unknown[] = [];

      if (filters?.tournamentId) {
        params.push(filters.tournamentId);
        conditions.push(`a.tournament_id = $${params.length}`);
      }
      if (filters?.status) {
        params.push(filters.status);
        conditions.push(`a.status = $${params.length}`);
      }

      const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
      const result = await this.db.query<Application>(
        `SELECT a.*,
                tour.name AS tournament_name,
                t.name AS team_name,
                t.short_name AS team_short_name,
                t.primary_color AS team_primary_color,
                u.email AS coach_email
         FROM applications a
         JOIN tournaments tour ON a.tournament_id = tour.id
         JOIN teams t ON a.team_id = t.id
         LEFT JOIN users u ON t.coach_id = u.id
         ${where}
         ORDER BY a.created_at DESC`,
        params,
      );
      return { items: result.rows, source: 'postgres' };
    }

    let items = this.store.applications.map((a) => this.store.hydrateApplication(a));
    if (filters?.tournamentId) {
      items = items.filter((a) => a.tournament_id === filters.tournamentId);
    }
    if (filters?.status) {
      items = items.filter((a) => a.status === filters.status);
    }
    return { items, source: 'memory' };
  }

  async create(dto: CreateApplicationDto): Promise<Application> {
    if (await this.db.isPostgresReady()) {
      const tRes = await this.db.query('SELECT id FROM tournaments WHERE id = $1', [
        dto.tournament_id,
      ]);
      if (tRes.rows.length === 0) throw new NotFoundException('Турнір не знайдено.');

      const teamRes = await this.db.query('SELECT id FROM teams WHERE id = $1', [dto.team_id]);
      if (teamRes.rows.length === 0) throw new NotFoundException('Команду не знайдено.');

      const dup = await this.db.query(
        'SELECT id FROM applications WHERE tournament_id = $1 AND team_id = $2',
        [dto.tournament_id, dto.team_id],
      );
      if (dup.rows.length > 0) {
        throw new ConflictException('Ця команда вже подала заявку на участь у цьому турнірі.');
      }

      const inserted = await this.db.query<{ id: number }>(
        `INSERT INTO applications (tournament_id, team_id, status)
         VALUES ($1, $2, 'pending')
         RETURNING id`,
        [dto.tournament_id, dto.team_id],
      );
      const { items } = await this.findAll({ tournamentId: dto.tournament_id });
      return items.find((i) => i.id === inserted.rows[0].id)!;
    }

    const tournament = this.store.tournaments.find((t) => t.id === dto.tournament_id);
    if (!tournament) throw new NotFoundException('Турнір не знайдено.');

    const team = this.store.teams.find((t) => t.id === dto.team_id);
    if (!team) throw new NotFoundException('Команду не знайдено.');

    const duplicate = this.store.applications.some(
      (a) => a.tournament_id === dto.tournament_id && a.team_id === dto.team_id,
    );
    if (duplicate) {
      throw new ConflictException('Ця команда вже подала заявку на участь у цьому турнірі.');
    }

    const created: Application = {
      id: this.store.getNextApplicationId(),
      tournament_id: dto.tournament_id,
      team_id: dto.team_id,
      status: 'pending',
      created_at: new Date().toISOString(),
    };
    this.store.applications.unshift(created);
    return this.store.hydrateApplication(created);
  }

  async updateStatus(id: number, status: ApplicationStatus): Promise<Application> {
    if (await this.db.isPostgresReady()) {
      const updated = await this.db.query<{ id: number; tournament_id: number }>(
        `UPDATE applications SET status = $1 WHERE id = $2 RETURNING id, tournament_id`,
        [status, id],
      );
      if (!updated.rows[0]) {
        throw new NotFoundException(`Заявку з ID ${id} не знайдено.`);
      }
      const { items } = await this.findAll({ tournamentId: updated.rows[0].tournament_id });
      return items.find((i) => i.id === id)!;
    }

    const app = this.store.applications.find((a) => a.id === id);
    if (!app) {
      throw new NotFoundException(`Заявку з ID ${id} не знайдено.`);
    }

    app.status = status;
    return this.store.hydrateApplication(app);
  }
}
