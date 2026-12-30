import { createAsyncThunk, createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { ApiSuccessResponse, Application, ApplicationStatus } from '@football/shared';
import { apiFetch } from '@/lib/api';

export interface ApplicationsState {
  items: Application[];
  statusFilter: 'all' | ApplicationStatus;
  loading: boolean;
  mutating: boolean;
  error: string | null;
}

const initialState: ApplicationsState = {
  items: [],
  statusFilter: 'all',
  loading: false,
  mutating: false,
  error: null,
};

export const fetchApplications = createAsyncThunk(
  'applications/fetchAll',
  async (tournamentId?: number) => {
    const query = tournamentId ? `?tournament_id=${tournamentId}` : '';
    const res = await apiFetch<ApiSuccessResponse<Application[]>>(`/applications${query}`);
    return res.data;
  },
);

export const submitApplication = createAsyncThunk(
  'applications/submit',
  async (payload: { tournament_id: number; team_id: number }) => {
    const res = await apiFetch<ApiSuccessResponse<Application>>('/applications', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
    return res.data;
  },
);

export const updateApplicationStatus = createAsyncThunk(
  'applications/updateStatus',
  async ({ id, status }: { id: number; status: ApplicationStatus }) => {
    const res = await apiFetch<ApiSuccessResponse<Application>>(`/applications/${id}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    return res.data;
  },
);

const applicationsSlice = createSlice({
  name: 'applications',
  initialState,
  reducers: {
    setApplicationStatusFilter(state, action: PayloadAction<'all' | ApplicationStatus>) {
      state.statusFilter = action.payload;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchApplications.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchApplications.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload;
      })
      .addCase(fetchApplications.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message ?? 'Не вдалося завантажити заявки';
      })
      .addCase(submitApplication.pending, (state) => {
        state.mutating = true;
      })
      .addCase(submitApplication.fulfilled, (state, action) => {
        state.mutating = false;
        state.items.unshift(action.payload);
      })
      .addCase(submitApplication.rejected, (state) => {
        state.mutating = false;
      })
      .addCase(updateApplicationStatus.fulfilled, (state, action) => {
        const idx = state.items.findIndex((a) => a.id === action.payload.id);
        if (idx !== -1) {
          state.items[idx] = action.payload;
        }
      });
  },
});

export const { setApplicationStatusFilter } = applicationsSlice.actions;
export default applicationsSlice.reducer;
