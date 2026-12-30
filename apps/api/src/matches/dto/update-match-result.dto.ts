import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsInt, IsOptional, Min } from 'class-validator';
import type { MatchStatus } from '@football/shared';

export class UpdateMatchResultDto {
  @ApiPropertyOptional({ example: 2 })
  @IsOptional()
  @IsInt()
  @Min(0, { message: 'Рахунок господарів має бути невідʼємним цілим числом.' })
  home_score?: number;

  @ApiPropertyOptional({ example: 1 })
  @IsOptional()
  @IsInt()
  @Min(0, { message: 'Рахунок гостей має бути невідʼємним цілим числом.' })
  away_score?: number;

  @ApiPropertyOptional({ enum: ['scheduled', 'in_progress', 'finished'] })
  @IsOptional()
  @IsIn(['scheduled', 'in_progress', 'finished'], {
    message: 'Статус матчу має бути: scheduled, in_progress або finished.',
  })
  status?: MatchStatus;

  @ApiPropertyOptional({
    description: 'ID команди-переможця (обовʼязковий для плей-оф у разі нічиєї / серії пенальті).',
  })
  @IsOptional()
  @IsInt()
  @Min(1)
  winner_team_id?: number;
}
