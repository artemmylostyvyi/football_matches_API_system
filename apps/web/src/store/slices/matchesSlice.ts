import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiSuccessResponse, Match, MatchStatus } from '@football/shared';
import { apiFetch } from '@/lib/api';

export interface MatchesState {
  items: Match[];
  statusFilter: 'all' | MatchStatus;
  tournamentFilter: number | 'all';
  loading: boolean;
  mutating: boolean;
  error: string | null;
}

const initialState: MatchesState = {
  items: [],
  statusFilter: 'all',
  tournamentFilter: 'all',
  loading: false,
  mutating: false,
  error: null,
};

export const fetchMatches = createAsyncThunk(
  'matches/fetchAll',
  async (tournamentId?: number) => {
    const query = tournamentId ? `?tournament_id=${tournamentId}` : '';
    const res = await apiFetch<ApiSuccessResponse<Match[]>>(`/matches${query}`);
    return res.data;
  },
);

export const createMatch = createAsyncThunk(
  'matches/create',
  async (payload: {
    tournament_id: number;
    home_team_id: number;
    away_team_id: number;
    match_date?: string;
  }) => {
    const res = await apiFetch<ApiSuccessResponse<Match>>('/matches', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },
);

export const updateMatchResult = createAsyncThunk(
  'matches/updateResult',
  async ({
    matchId,
    home_score,
    away_score,
    status,
    winner_team_id,
  }: {
    matchId: number;
    home_score: number;
    away_score: number;
    status: MatchStatus;
    winner_team_id?: number;
  }) => {
    const res = await apiFetch<
      ApiSuccessResponse<Match> & { advanced_to_match_id?: number | null }
    >(`/matches/${matchId}/result`, {
      method: 'PATCH',
      body: JSON.stringify({ home_score, away_score, status, winner_team_id }),
    });
    return {
      match: res.data,
      message: res.message ?? 'Результат оновлено',
      advancedToMatchId: res.advanced_to_match_id ?? null,
    };
  },
);

const matchesSlice = createSlice({
  name: 'matches',
  initialState,
  reducers: {
    setMatchStatusFilter(state, action: PayloadAction<'all' | MatchStatus>) {
      state.statusFilter = action.payload;
    },
    setMatchTournamentFilter(state, action: PayloadAction<number | 'all'>) {
      state.tournamentFilter = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchMatches.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchMatches.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchMatches.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Не вдалося завантажити матчі';
      })
      .addCase(createMatch.pending, (state) => {
        state.mutating = true;
      })
      .addCase(createMatch.fulfilled, (state, action) => {
        state.mutating = false;
        state.items.push(action.payload);
      })
      .addCase(createMatch.rejected, (state) => {
        state.mutating = false;
      })
      .addCase(updateMatchResult.pending, (state) => {
        state.mutating = true;
      })
      .addCase(updateMatchResult.fulfilled, (state, action) => {
        state.mutating = false;
        const idx = state.items.findIndex((m) => m.id === action.payload.match.id);
        if (idx !== -1) {
          state.items[idx] = action.payload.match;
        }
      })
      .addCase(updateMatchResult.rejected, (state) => {
        state.mutating = false;
      });
  },
});

export const { setMatchStatusFilter, setMatchTournamentFilter } = matchesSlice.actions;
export default matchesSlice.reducer;
