import { ApiProperty } from '@nestjs/swagger';
import { IsInt, Min } from 'class-validator';

export class CreateApplicationDto {
  @ApiProperty({ example: 3 })
  @IsInt()
  @Min(1)
  tournament_id!: number;

  @ApiProperty({ example: 4 })
  @IsInt()
  @Min(1)
  team_id!: number;
}
