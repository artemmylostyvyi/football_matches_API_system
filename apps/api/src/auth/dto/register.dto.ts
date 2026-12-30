import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEmail, IsIn, IsOptional, IsString, MinLength } from 'class-validator';
import type { UserRole } from '@football/shared';

export class RegisterDto {
  @ApiProperty({ example: 'manager@club.ua' })
  @IsEmail({}, { message: 'Вкажіть коректний email.' })
  email!: string;

  @ApiProperty({ example: 'strongPass123', minLength: 6 })
  @IsString()
  @MinLength(6, { message: 'Пароль повинен містити щонайменше 6 символів.' })
  password!: string;

  @ApiPropertyOptional({ enum: ['admin', 'coach', 'fan'], default: 'fan' })
  @IsOptional()
  @IsIn(['admin', 'coach', 'fan'], { message: 'Недопустима роль користувача.' })
  role?: UserRole;
}
