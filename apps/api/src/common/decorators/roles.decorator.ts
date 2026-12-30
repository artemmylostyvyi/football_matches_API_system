import { SetMetadata } from '@nestjs/common';
import type { UserRole } from '@football/shared';

export const ROLES_KEY = 'roles';

/**
 * Декоратор для обмеження доступу до ендпоїнта за ролями (RBAC).
 * Приклад: @Roles('admin', 'coach')
 */
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
