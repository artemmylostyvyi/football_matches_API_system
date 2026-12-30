import { describe, expect, it } from 'vitest';
import reducer, {
  fetchTournaments,
  setFormatFilter,
  setSearchQuery,
} from './tournamentsSlice';
import type { Tournament } from '@football/shared';

describe('tournamentsSlice', () => {
  it('updates searchQuery and formatFilter synchronously', () => {
    let state = reducer(undefined, setSearchQuery('Кубок'));
    expect(state.searchQuery).toBe('Кубок');

    state = reducer(state, setFormatFilter('knockout'));
    expect(state.formatFilter).toBe('knockout');
  });

  it('stores fetched tournaments on fetchTournaments.fulfilled', () => {
    const sample: Tournament[] = [
      {
        id: 1,
        name: 'Кубок України 2026',
        description: 'Плей-оф',
        format: 'knockout',
        max_teams: 8,
        start_date: '2026-04-10',
        end_date: '2026-05-30',
        created_by: 1,
        created_at: '2026-04-01T10:00:00.000Z',
      },
    ];

    const state = reducer(undefined, fetchTournaments.fulfilled(sample, 'req-1', undefined));
    expect(state.loading).toBe(false);
    expect(state.items).toHaveLength(1);
    expect(state.items[0].name).toBe('Кубок України 2026');
  });
});
