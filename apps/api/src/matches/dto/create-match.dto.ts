import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsDateString, IsInt, IsOptional, Min } from 'class-validator';

export class CreateMatchDto {
  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  tournament_id!: number;

  @ApiProperty({ example: 1 })
  @IsInt()
  @Min(1)
  home_team_id!: number;

  @ApiProperty({ example: 2 })
  @IsInt()
  @Min(1)
  away_team_id!: number;

  @ApiPropertyOptional({ example: '2026-05-20T18:00:00.000Z' })
  @IsOptional()
  @IsDateString()
  match_date?: string;
}
