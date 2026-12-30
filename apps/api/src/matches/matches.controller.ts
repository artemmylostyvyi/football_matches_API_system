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
import type { MatchStatus } from '@football/shared';
import { MatchesService } from './matches.service';
import { CreateMatchDto } from './dto/create-match.dto';
import { UpdateMatchResultDto } from './dto/update-match-result.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@ApiTags('Matches')
@Controller('matches')
export class MatchesController {
  constructor(private readonly matchesService: MatchesService) {}

  @Get()
  @ApiOperation({ summary: 'Список усіх матчів із фільтрацією за турніром та статусом' })
  @ApiQuery({ name: 'tournament_id', required: false })
  @ApiQuery({ name: 'status', required: false, enum: ['scheduled', 'in_progress', 'finished'] })
  async findAll(
    @Query('tournament_id') tournamentId?: string,
    @Query('status') status?: MatchStatus,
  ) {
    const parsedId = tournamentId ? Number(tournamentId) : undefined;
    const { items, source } = await this.matchesService.findAll({
      tournamentId: Number.isFinite(parsedId) ? parsedId : undefined,
      status,
    });
    return {
      status: 'success',
      results: items.length,
      source,
      data: items,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Детальна інформація про матч' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const data = await this.matchesService.findOne(id);
    return { status: 'success', data };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Створити новий матч (admin)' })
  async create(@Body() dto: CreateMatchDto) {
    const data = await this.matchesService.create(dto);
    return {
      status: 'success',
      message: 'Матч успішно створено.',
      data,
    };
  }

  @Patch(':id/result')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  @ApiBearerAuth()
  @ApiOperation({
    summary:
      'Оновити рахунок і статус матчу; у плей-оф автоматично просуває переможця в наступний раунд (admin)',
  })
  async updateResult(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateMatchResultDto,
  ) {
    const { match, advancedToMatchId } = await this.matchesService.updateResult(id, dto);
    return {
      status: 'success',
      message: advancedToMatchId
        ? 'Результат збережено, переможець автоматично пройшов до наступного раунду сітки!'
        : 'Результат матчу оновлено.',
      advanced_to_match_id: advancedToMatchId,
      data: match,
    };
  }
}
