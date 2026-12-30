import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { Pool, QueryResult, QueryResultRow } from 'pg';

/**
 * Сервіс підключення до PostgreSQL з автоматичним визначенням доступності.
 * Якщо DATA_MODE=memory (наприклад, у E2E-тестах) або Postgres не запущено,
 * API коректно працює на повноцінному stateful in-memory сховищі.
 */
@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private readonly pool: Pool | null;
  private pgAvailable: boolean | null = null;

  constructor() {
    if (process.env.DATA_MODE === 'memory' || process.env.NODE_ENV === 'test') {
      this.pool = null;
      this.pgAvailable = false;
      return;
    }

    this.pool = new Pool({
      host: process.env.DB_HOST ?? 'localhost',
      port: Number(process.env.DB_PORT ?? 5432),
      user: process.env.DB_USER ?? 'postgres',
      password: process.env.DB_PASSWORD ?? 'secret_password',
      database: process.env.DB_NAME ?? 'tournament_db',
      connectionTimeoutMillis: 1500,
    });
  }

  async isPostgresReady(): Promise<boolean> {
    if (!this.pool) return false;
    if (this.pgAvailable !== null) return this.pgAvailable;

    try {
      await this.pool.query('SELECT 1');
      this.pgAvailable = true;
      this.logger.log('Підключено до PostgreSQL');
    } catch {
      this.pgAvailable = false;
      this.logger.warn(
        'PostgreSQL недоступний — увімкнено повнофункціональний in-memory режим із демо-даними.',
      );
    }

    return this.pgAvailable;
  }

  async query<T extends QueryResultRow = QueryResultRow>(
    text: string,
    params?: unknown[],
  ): Promise<QueryResult<T>> {
    if (!this.pool) {
      throw new Error('PostgreSQL вимкнено в поточному режимі');
    }
    return this.pool.query<T>(text, params);
  }

  async onModuleDestroy(): Promise<void> {
    if (this.pool) {
      await this.pool.end();
    }
  }
}
