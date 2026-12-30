import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import type { UserRole } from '@football/shared';

export interface AuthUserPayload {
  userId: number;
  email: string;
  role: UserRole;
}

/**
 * Витягує автентифікованого користувача з об'єкта Request (після JwtAuthGuard).
 */
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext): AuthUserPayload => {
    const request = ctx.switchToHttp().getRequest<{ user: AuthUserPayload }>();
    return request.user;
  },
);
