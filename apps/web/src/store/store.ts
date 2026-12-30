import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import tournamentsReducer from './slices/tournamentsSlice';
import teamsReducer from './slices/teamsSlice';
import matchesReducer from './slices/matchesSlice';
import applicationsReducer from './slices/applicationsSlice';
import uiReducer from './slices/uiSlice';

export const makeStore = () =>
  configureStore({
    reducer: {
      auth: authReducer,
      tournaments: tournamentsReducer,
      teams: teamsReducer,
      matches: matchesReducer,
      applications: applicationsReducer,
      ui: uiReducer,
    },
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore['getState']>;
export type AppDispatch = AppStore['dispatch'];
