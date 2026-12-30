import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { ApplicationStatus } from '@football/shared';
import { ApplicationsService } from './applications.service';
import { CreateApplicationDto } from './dto/create-application.dto';
import { UpdateApplicationStatusDto } from './dto/update-application-status.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Applications')
@Controller('applications')
export class ApplicationsController {
  constructor(private readonly applicationsService: ApplicationsService) {}

  @Get()
  @ApiOperation({ summary: 'Список заявок команд на участь у турнірах' })
  @ApiQuery({ name: 'tournament_id', required: false })
  @ApiQuery({ name: 'status', required: false, enum: ['pending', 'approved', 'rejected'] })
  async findAll(
    @Query('tournament_id') tournamentId?: string,
    @Query('status') status?: ApplicationStatus,
  ) {
    const parsedTournamentId = tournamentId ? Number(tournamentId) : undefined;
    const { items, source } = await this.applicationsService.findAll({
      tournamentId: Number.isFinite(parsedTournamentId) ? parsedTournamentId : undefined,
      status,
    });
    return {
      status: 'success',
      results: items.length,
      source,
      data: items,
    };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'coach')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Подати заявку команди на турнір (admin, coach)' })
  async create(@Body() dto: CreateApplicationDto) {
    const data = await this.applicationsService.create(dto);
    return {
      status: 'success',
      message: 'Заявку успішно подано.',
      data,
    };
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Схвалити або відхилити заявку команди (admin)' })
  async updateStatus(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateApplicationStatusDto,
  ) {
    const data = await this.applicationsService.updateStatus(id, dto.status);
    return {
      status: 'success',
      message: 'Статус заявки оновлено.',
      data,
    };
  }
}
