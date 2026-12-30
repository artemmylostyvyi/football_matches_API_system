import { describe, expect, it, beforeEach } from 'vitest';
import reducer, {
  clearFavorites,
  hydrateFavorites,
  setOnlyFavorites,
  toggleFavoriteTeam,
} from './teamsSlice';

describe('teamsSlice', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('toggles favorite team IDs and persists to localStorage', () => {
    let state = reducer(undefined, toggleFavoriteTeam(1));
    expect(state.favoriteIds).toEqual([1]);

    state = reducer(state, toggleFavoriteTeam(5));
    expect(state.favoriteIds).toEqual([1, 5]);
    expect(JSON.parse(window.localStorage.getItem('pitchpulse_favorite_teams') || '[]')).toEqual([
      1, 5,
    ]);

    state = reducer(state, toggleFavoriteTeam(1));
    expect(state.favoriteIds).toEqual([5]);
  });

  it('hydrates favorites from localStorage and clears them', () => {
    window.localStorage.setItem('pitchpulse_favorite_teams', JSON.stringify([2, 4]));
    let state = reducer(undefined, hydrateFavorites());
    expect(state.favoriteIds).toEqual([2, 4]);

    state = reducer(state, setOnlyFavorites(true));
    expect(state.onlyFavorites).toBe(true);

    state = reducer(state, clearFavorites());
    expect(state.favoriteIds).toEqual([]);
  });
});
