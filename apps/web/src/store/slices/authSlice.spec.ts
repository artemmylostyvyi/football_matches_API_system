import { describe, expect, it } from 'vitest';
import reducer, { loginUser, logout } from './authSlice';

describe('authSlice', () => {
  it('stores user and token on loginUser.fulfilled and clears on logout', () => {
    let state = reducer(
      undefined,
      loginUser.fulfilled(
        {
          user: { id: 1, email: 'admin@example.com', role: 'admin' },
          token: 'mock-jwt-token',
        },
        'req-login',
        { email: 'admin@example.com', password: 'admin123' },
      ),
    );

    expect(state.user?.role).toBe('admin');
    expect(state.token).toBe('mock-jwt-token');

    state = reducer(state, logout());
    expect(state.user).toBeNull();
    expect(state.token).toBeNull();
  });
});
