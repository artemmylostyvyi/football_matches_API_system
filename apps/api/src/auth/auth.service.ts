import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import type { AuthResponse, SafeUser, UserRole } from '@football/shared';
import { DatabaseService } from '../database/database.service';
import { MemoryStoreService, type StoredUser } from '../database/memory-store.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly db: DatabaseService,
    private readonly store: MemoryStoreService,
    private readonly jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    const role: UserRole = dto.role ?? 'fan';
    const passwordHash = await bcrypt.hash(dto.password, 10);

    if (await this.db.isPostgresReady()) {
      const existing = await this.db.query<{ id: number }>(
        'SELECT id FROM users WHERE LOWER(email) = $1',
        [normalizedEmail],
      );
      if (existing.rows.length > 0) {
        throw new ConflictException('Користувач з таким email вже існує.');
      }

      const created = await this.db.query<SafeUser>(
        `INSERT INTO users (email, password_hash, role)
         VALUES ($1, $2, $3)
         RETURNING id, email, role, created_at`,
        [normalizedEmail, passwordHash, role],
      );

      const user = created.rows[0];
      const token = await this.signToken(user);
      return { user, token };
    }

    const exists = this.store.users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) {
      throw new ConflictException('Користувач з таким email вже існує.');
    }

    const newUser: StoredUser = {
      id: this.store.getNextUserId(),
      email: normalizedEmail,
      password_hash: passwordHash,
      role,
      created_at: new Date().toISOString(),
    };
    this.store.users.push(newUser);

    const safeUser: SafeUser = {
      id: newUser.id,
      email: newUser.email,
      role: newUser.role,
      created_at: newUser.created_at,
    };
    const token = await this.signToken(safeUser);
    return { user: safeUser, token };
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const normalizedEmail = dto.email.trim().toLowerCase();
    let user: StoredUser | null = null;

    if (await this.db.isPostgresReady()) {
      const res = await this.db.query<StoredUser>(
        'SELECT id, email, password_hash, role, created_at FROM users WHERE LOWER(email) = $1',
        [normalizedEmail],
      );
      user = res.rows[0] ?? null;
    } else {
      user = this.store.users.find((u) => u.email.toLowerCase() === normalizedEmail) ?? null;
    }

    if (!user) {
      throw new UnauthorizedException('Невірний email або пароль.');
    }

    const isMatch = await bcrypt.compare(dto.password, user.password_hash);
    if (!isMatch) {
      throw new UnauthorizedException('Невірний email або пароль.');
    }

    const safeUser: SafeUser = {
      id: user.id,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
    };
    const token = await this.signToken(safeUser);
    return { user: safeUser, token };
  }

  async getMe(userId: number): Promise<SafeUser> {
    if (await this.db.isPostgresReady()) {
      const res = await this.db.query<SafeUser>(
        'SELECT id, email, role, created_at FROM users WHERE id = $1',
        [userId],
      );
      if (!res.rows[0]) {
        throw new NotFoundException('Користувача не знайдено.');
      }
      return res.rows[0];
    }

    const user = this.store.users.find((u) => u.id === userId);
    if (!user) {
      throw new NotFoundException('Користувача не знайдено.');
    }
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      created_at: user.created_at,
    };
  }

  private async signToken(user: SafeUser): Promise<string> {
    return this.jwtService.signAsync({
      userId: user.id,
      email: user.email,
      role: user.role,
    });
  }
}
