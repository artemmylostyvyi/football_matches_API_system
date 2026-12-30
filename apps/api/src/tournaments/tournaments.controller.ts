import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import type { TournamentFormat } from '@football/shared';
import { TournamentsService } from './tournaments.service';
import { CreateTournamentDto } from './dto/create-tournament.dto';
import { GenerateBracketDto } from './dto/generate-bracket.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser, type AuthUserPayload } from '../common/decorators/current-user.decorator';

@ApiTags('Tournaments')
@Controller('tournaments')
export class TournamentsController {
  constructor(private readonly tournamentsService: TournamentsService) {}

  @Get()
  @ApiOperation({ summary: 'Список усіх турнірів із підтримкою пошуку та фільтрації' })
  @ApiQuery({ name: 'search', required: false })
  @ApiQuery({ name: 'format', required: false, enum: ['knockout', 'league', 'hybrid'] })
  async findAll(
    @Query('search') search?: string,
    @Query('format') format?: TournamentFormat,
  ) {
    const { items, source } = await this.tournamentsService.findAll({ search, format });
    return {
      status: 'success',
      results: items.length,
      source,
      data: items,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Детальна інформація про турнір' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const data = await this.tournamentsService.findOne(id);
    return { status: 'success', data };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'coach')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Створити новий турнір (admin, coach)' })
  async create(@Body() dto: CreateTournamentDto, @CurrentUser() user: AuthUserPayload) {
    const data = await this.tournamentsService.create(dto, user.userId);
    return {
      status: 'success',
      message: 'Турнір успішно створено.',
      data,
    };
  }

  @Get(':id/bracket')
  @ApiOperation({ summary: 'Отримати турнірну сітку плей-оф (раунди, слоти, чемпіон)' })
  async getBracket(@Param('id', ParseIntPipe) id: number) {
    const data = await this.tournamentsService.getBracket(id);
    return { status: 'success', data };
  }

  @Post(':id/bracket/generate')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Згенерувати турнірну сітку плей-оф зі схвалених команд (admin)' })
  async generateBracket(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: GenerateBracketDto,
  ) {
    const data = await this.tournamentsService.generateBracket(id, dto);
    return {
      status: 'success',
      message: 'Турнірну сітку успішно згенеровано.',
      data,
    };
  }

  @Get(':id/standings')
  @ApiOperation({ summary: 'Отримати турнірну таблицю (очки, різниця голів, форма)' })
  async getStandings(@Param('id', ParseIntPipe) id: number) {
    const data = await this.tournamentsService.getStandings(id);
    return {
      status: 'success',
      results: data.length,
      data,
    };
  }

  @Get(':id/matches')
  @ApiOperation({ summary: 'Отримати всі матчі конкретного турніру' })
  async getMatches(@Param('id', ParseIntPipe) id: number) {
    const data = await this.tournamentsService.getTournamentMatches(id);
    return {
      status: 'success',
      results: data.length,
      data,
    };
  }
}
