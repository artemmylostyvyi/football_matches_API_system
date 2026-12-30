import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { UserRole } from '@football/shared';
import { ROLES_KEY } from '../decorators/roles.decorator';
import type { AuthUserPayload } from '../decorators/current-user.decorator';

/**
 * Guard перевіряє, чи має поточний користувач одну з дозволених ролей (@Roles).
 */
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{ user?: AuthUserPayload }>();
    const user = request.user;

    if (!user || !requiredRoles.includes(user.role)) {
      throw new ForbiddenException(
        `Доступ заборонено. Необхідна роль: ${requiredRoles.join(' або ')}.`,
      );
    }

    return true;
  }
}
