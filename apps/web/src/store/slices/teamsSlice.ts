import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiSuccessResponse, Team, TeamDetail } from '@football/shared';
import { apiFetch } from '@/lib/api';

const FAVORITES_KEY = 'pitchpulse_favorite_teams';

export interface TeamsState {
  items: Team[];
  selectedTeam: TeamDetail | null;
  favoriteIds: number[];
  onlyFavorites: boolean;
  loading: boolean;
  detailLoading: boolean;
  mutating: boolean;
  error: string | null;
}

const initialState: TeamsState = {
  items: [],
  selectedTeam: null,
  favoriteIds: [],
  onlyFavorites: false,
  loading: false,
  detailLoading: false,
  mutating: false,
  error: null,
};

export const fetchTeams = createAsyncThunk('teams/fetchAll', async () => {
  const res = await apiFetch<ApiSuccessResponse<Team[]>>('/teams');
  return res.data;
});

export const fetchTeamDetail = createAsyncThunk('teams/fetchOne', async (id: number) => {
  const res = await apiFetch<ApiSuccessResponse<TeamDetail>>(`/teams/${id}`);
  return res.data;
});

export const createTeam = createAsyncThunk(
  'teams/create',
  async (payload: {
    name: string;
    short_name?: string;
    city?: string;
    primary_color?: string;
    description?: string;
  }) => {
    const res = await apiFetch<ApiSuccessResponse<Team>>('/teams', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },
);

const persistFavorites = (ids: number[]) => {
  if (typeof window !== 'undefined' && typeof window.localStorage?.setItem === 'function') {
    window.localStorage.setItem(FAVORITES_KEY, JSON.stringify(ids));
  }
};

const teamsSlice = createSlice({
  name: 'teams',
  initialState,
  reducers: {
    hydrateFavorites(state) {
      if (typeof window === 'undefined' || typeof window.localStorage?.getItem !== 'function') {
        return;
      }
      try {
        const raw = window.localStorage.getItem(FAVORITES_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            state.favoriteIds = parsed.filter((x): x is number => typeof x === 'number');
          }
        }
      } catch {
        state.favoriteIds = [];
      }
    },
    toggleFavoriteTeam(state, action: PayloadAction<number>) {
      const id = action.payload;
      if (state.favoriteIds.includes(id)) {
        state.favoriteIds = state.favoriteIds.filter((item) => item !== id);
      } else {
        state.favoriteIds.push(id);
      }
      persistFavorites(state.favoriteIds);
    },
    setOnlyFavorites(state, action: PayloadAction<boolean>) {
      state.onlyFavorites = action.payload;
    },
    clearFavorites(state) {
      state.favoriteIds = [];
      persistFavorites([]);
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTeams.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchTeams.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchTeams.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Не вдалося завантажити команди';
      })
      .addCase(fetchTeamDetail.pending, (state) => {
        state.detailLoading = true;
        state.error = null;
      })
      .addCase(fetchTeamDetail.fulfilled, (state, action) => {
        state.detailLoading = false;
        state.selectedTeam = action.payload;
      })
      .addCase(fetchTeamDetail.rejected, (state, action) => {
        state.detailLoading = false;
        state.error = action.error.message ?? 'Не вдалося завантажити профіль команди';
      })
      .addCase(createTeam.pending, (state) => {
        state.mutating = true;
      })
      .addCase(createTeam.fulfilled, (state, action) => {
        state.mutating = false;
        state.items.unshift(action.payload);
      })
      .addCase(createTeam.rejected, (state) => {
        state.mutating = false;
      });
  },
});

export const { hydrateFavorites, toggleFavoriteTeam, setOnlyFavorites, clearFavorites } =
  teamsSlice.actions;
export default teamsSlice.reducer;
