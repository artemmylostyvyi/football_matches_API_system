import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class CreateTeamDto {
  @ApiProperty({ example: 'Ворскла Полтава' })
  @IsString()
  @MinLength(2, { message: 'Назва команди повинна містити щонайменше 2 символи.' })
  name!: string;

  @ApiPropertyOptional({ example: 'VOR', maxLength: 6 })
  @IsOptional()
  @IsString()
  @MaxLength(6)
  short_name?: string;

  @ApiPropertyOptional({ example: 'Полтава' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiPropertyOptional({ example: '#16A34A' })
  @IsOptional()
  @IsString()
  primary_color?: string;

  @ApiPropertyOptional({ example: 'Полтавський футбольний клуб' })
  @IsOptional()
  @IsString()
  description?: string;
}
