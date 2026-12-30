import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Max,
  Min,
  MinLength,
} from 'class-validator';
import type { TournamentFormat } from '@football/shared';

export class CreateTournamentDto {
  @ApiProperty({ example: 'Осінній Кубок 2026' })
  @IsString()
  @MinLength(3, { message: 'Назва турніру має містити щонайменше 3 символи.' })
  name!: string;

  @ApiPropertyOptional({ example: 'Аматорський турнір серед 8 команд' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: ['knockout', 'league', 'hybrid'], default: 'knockout' })
  @IsOptional()
  @IsIn(['knockout', 'league', 'hybrid'], { message: 'Недопустимий формат турніру.' })
  format?: TournamentFormat;

  @ApiPropertyOptional({ example: 8, default: 8 })
  @IsOptional()
  @IsInt()
  @Min(2)
  @Max(32)
  max_teams?: number;

  @ApiPropertyOptional({ example: '2026-09-01' })
  @IsOptional()
  @IsDateString({}, { message: 'start_date має бути у форматі ISO дати (YYYY-MM-DD).' })
  start_date?: string;

  @ApiPropertyOptional({ example: '2026-10-15' })
  @IsOptional()
  @IsDateString({}, { message: 'end_date має бути у форматі ISO дати (YYYY-MM-DD).' })
  end_date?: string;
}
