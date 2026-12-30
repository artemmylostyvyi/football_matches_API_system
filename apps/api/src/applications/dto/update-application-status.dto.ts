import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import type { ApplicationStatus } from '@football/shared';

export class UpdateApplicationStatusDto {
  @ApiProperty({ enum: ['pending', 'approved', 'rejected'] })
  @IsIn(['pending', 'approved', 'rejected'], {
    message: 'Неприпустимий статус заявки. Використовуйте: pending, approved або rejected.',
  })
  status!: ApplicationStatus;
}
