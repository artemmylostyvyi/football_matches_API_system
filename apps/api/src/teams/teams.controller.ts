import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { TeamsService } from './teams.service';
import { CreateTeamDto } from './dto/create-team.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser, type AuthUserPayload } from '../common/decorators/current-user.decorator';

@ApiTags('Teams')
@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Get()
  @ApiOperation({ summary: 'Список усіх футбольних команд' })
  async findAll() {
    const { items, source } = await this.teamsService.findAll();
    return {
      status: 'success',
      results: items.length,
      source,
      data: items,
    };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Детальна сторінка команди зі статистикою та останніми матчами' })
  async findOne(@Param('id', ParseIntPipe) id: number) {
    const data = await this.teamsService.findOne(id);
    return { status: 'success', data };
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin', 'coach')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Створити нову команду (admin, coach)' })
  async create(@Body() dto: CreateTeamDto, @CurrentUser() user: AuthUserPayload) {
    const data = await this.teamsService.create(dto, user.userId);
    return {
      status: 'success',
      message: 'Команду успішно створено.',
      data,
    };
  }
}
