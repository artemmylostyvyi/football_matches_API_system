import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsInt, IsOptional } from 'class-validator';

export class GenerateBracketDto {
  @ApiPropertyOptional({
    type: [Number],
    description:
      'Опціональний список ID команд для посіву. Якщо не вказано — беруться всі схвалені заявки турніру.',
  })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  team_ids?: number[];

  @ApiPropertyOptional({
    default: false,
    description: 'Якщо true — перегенерує сітку, замінивши попередні плей-оф матчі.',
  })
  @IsOptional()
  @IsBoolean()
  force?: boolean;
}
