import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { CurrentUser, type AuthUserPayload } from '../common/decorators/current-user.decorator';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Реєстрація нового користувача та видача JWT' })
  async register(@Body() dto: RegisterDto) {
    const data = await this.authService.register(dto);
    return {
      status: 'success',
      message: 'Реєстрація успішна.',
      data,
    };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Вхід користувача та отримання JWT-токена' })
  async login(@Body() dto: LoginDto) {
    const data = await this.authService.login(dto);
    return {
      status: 'success',
      message: 'Авторизація успішна.',
      data,
    };
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Отримати профіль поточного авторизованого користувача' })
  async me(@CurrentUser() user: AuthUserPayload) {
    const profile = await this.authService.getMe(user.userId);
    return {
      status: 'success',
      data: profile,
    };
  }
}
