import { Controller, Get } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { DatabaseService } from '../database/database.service';

@ApiTags('Health')
@Controller('health')
export class HealthController {
  constructor(private readonly db: DatabaseService) {}

  @Get()
  @ApiOperation({ summary: 'Перевірка стану API та підключення до БД' })
  async check() {
    const pgReady = await this.db.isPostgresReady();
    return {
      status: 'ok',
      service: 'pitchpulse-api',
      framework: 'NestJS 11',
      storage: pgReady ? 'postgres' : 'memory',
      uptime_seconds: Math.round(process.uptime()),
      timestamp: new Date().toISOString(),
    };
  }
}
