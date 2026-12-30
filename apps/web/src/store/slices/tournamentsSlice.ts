import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type {
  ApiSuccessResponse,
  StandingsRow,
  Tournament,
  TournamentBracket,
  TournamentFormat,
} from '@football/shared';
import { apiFetch } from '@/lib/api';

export interface TournamentsState {
  items: Tournament[];
  selectedTournament: Tournament | null;
  bracket: TournamentBracket | null;
  standings: StandingsRow[];
  searchQuery: string;
  formatFilter: 'all' | TournamentFormat;
  loading: boolean;
  detailLoading: boolean;
  mutating: boolean;
  error: string | null;
}

const initialState: TournamentsState = {
  items: [],
  selectedTournament: null,
  bracket: null,
  standings: [],
  searchQuery: '',
  formatFilter: 'all',
  loading: false,
  detailLoading: false,
  mutating: false,
  error: null,
};

export const fetchTournaments = createAsyncThunk('tournaments/fetchAll', async () => {
  const res = await apiFetch<ApiSuccessResponse<Tournament[]>>('/tournaments');
  return res.data;
});

export const fetchTournamentBundle = createAsyncThunk(
  'tournaments/fetchBundle',
  async (id: number) => {
    const [tourRes, bracketRes, standingsRes] = await Promise.all([
      apiFetch<ApiSuccessResponse<Tournament>>(`/tournaments/${id}`),
      apiFetch<ApiSuccessResponse<TournamentBracket>>(`/tournaments/${id}/bracket`),
      apiFetch<ApiSuccessResponse<StandingsRow[]>>(`/tournaments/${id}/standings`),
    ]);
    return {
      tournament: tourRes.data,
      bracket: bracketRes.data,
      standings: standingsRes.data,
    };
  },
);

export const createTournament = createAsyncThunk(
  'tournaments/create',
  async (payload: {
    name: string;
    description?: string;
    format: TournamentFormat;
    max_teams: number;
    start_date?: string;
    end_date?: string;
  }) => {
    const res = await apiFetch<ApiSuccessResponse<Tournament>>('/tournaments', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },
);

export const generateTournamentBracket = createAsyncThunk(
  'tournaments/generateBracket',
  async ({ tournamentId, force = false }: { tournamentId: number; force?: boolean }) => {
    const res = await apiFetch<ApiSuccessResponse<TournamentBracket>>(
      `/tournaments/${tournamentId}/bracket/generate`,
      {
        method: 'POST',
        body: JSON.stringify({ force }),
      },
    );
    return res.data;
  },
);

const tournamentsSlice = createSlice({
  name: 'tournaments',
  initialState,
  reducers: {
    setSearchQuery(state, action: PayloadAction<string>) {
      state.searchQuery = action.payload;
    },
    setFormatFilter(state, action: PayloadAction<'all' | TournamentFormat>) {
      state.formatFilter = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTournaments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTournaments.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTournaments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Не вдалося завантажити турніри';
      })
      .addCase(fetchTournamentBundle.pending, (state) => {
        state.detailLoading = true;
        state.error = null;
      })
      .addCase(fetchTournamentBundle.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedTournament = action.payload.tournament;
        state.bracket = action.payload.bracket;
        state.standings = action.payload.standings;
      })
      .addCase(fetchTournamentBundle.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = action.error.message ?? 'Не вдалося завантажити дані турніру';
      })
      .addCase(createTournament.pending, (state) => {
        state.mutating = true;
      })
      .addCase(createTournament.fulfilled, (state, action) => {
        state.mutating = false;
        state.items.unshift(action.payload);
      })
      .addCase(createTournament.rejected, (state) => {
        state.mutating = false;
      })
      .addCase(generateTournamentBracket.pending, (state) => {
        state.mutating = true;
      })
      .addCase(generateTournamentBracket.fulfilled, (state, action) => {
        state.mutating = false;
        state.bracket = action.payload;
      })
      .addCase(generateTournamentBracket.rejected, (state) => {
        state.mutating = false;
      });
  },
});

export const { setSearchQuery, setFormatFilter } = tournamentsSlice.actions;
export default tournamentsSlice.reducer;
