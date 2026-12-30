import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { AuthService } from './auth.service';
import { DatabaseService } from '../database/database.service';
import { MemoryStoreService } from '../database/memory-store.service';

describe('AuthService', () => {
  let authService: AuthService;
  let store: MemoryStoreService;
  let jwtService: JwtService;

  beforeEach(() => {
    process.env.DATA_MODE = 'memory';
    const db = new DatabaseService();
    store = new MemoryStoreService();
    jwtService = new JwtService({ secret: 'unit-test-secret' });
    authService = new AuthService(db, store, jwtService);
  });

  it('registers a new user and returns a valid JWT', async () => {
    const result = await authService.register({
      email: 'newcoach@club.ua',
      password: 'password123',
      role: 'coach',
    });

    expect(result.user.email).toBe('newcoach@club.ua');
    expect(result.user.role).toBe('coach');
    expect(result.token).toBeTruthy();

    const decoded = await jwtService.verifyAsync(result.token);
    expect(decoded.userId).toBe(result.user.id);
    expect(decoded.role).toBe('coach');
  });

  it('rejects duplicate email registration with ConflictException', async () => {
    await expect(
      authService.register({ email: 'admin@example.com', password: 'password123' }),
    ).rejects.toThrow(ConflictException);
  });

  it('logs in seeded demo admin and rejects wrong password', async () => {
    const ok = await authService.login({ email: 'admin@example.com', password: 'admin123' });
    expect(ok.user.role).toBe('admin');

    await expect(
      authService.login({ email: 'admin@example.com', password: 'wrong' }),
    ).rejects.toThrow(UnauthorizedException);
  });
});
