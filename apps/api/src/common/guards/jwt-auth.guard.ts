import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import type { Request } from 'express';
import type { AuthUserPayload } from '../decorators/current-user.decorator';

/**
 * Guard перевіряє JWT-токен у заголовку Authorization: Bearer <token>.
 */
@Injectable()
export class JwtAuthGuard implements CanActivate {
  constructor(private readonly jwtService: JwtService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request & { user?: AuthUserPayload }>();
    const authHeader = request.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('Токен авторизації відсутній або має невірний формат.');
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      throw new UnauthorizedException('Токен авторизації порожній.');
    }

    try {
      const payload = await this.jwtService.verifyAsync<AuthUserPayload>(token);
      request.user = payload;
      return true;
    } catch {
      throw new UnauthorizedException('Токен недійсний або прострочений.');
    }
  }
}
