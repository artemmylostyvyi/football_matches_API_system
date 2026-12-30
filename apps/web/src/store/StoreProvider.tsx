'use client';

import { useEffect, useRef } from 'react';
import { Provider } from 'react-redux';
import { makeStore, type AppStore } from './store';
import { restoreSession } from './slices/authSlice';
import { hydrateFavorites, fetchTeams } from './slices/teamsSlice';
import { fetchTournaments } from './slices/tournamentsSlice';
import { fetchMatches } from './slices/matchesSlice';
import { fetchApplications } from './slices/applicationsSlice';

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const storeRef = useRef<AppStore | null>(null);
  if (!storeRef.current) {
    storeRef.current = makeStore();
  }

  useEffect(() => {
    const store = storeRef.current;
    if (!store) return;

    store.dispatch(hydrateFavorites());
    void store.dispatch(restoreSession());
    void store.dispatch(fetchTournaments());
    void store.dispatch(fetchTeams());
    void store.dispatch(fetchMatches());
    void store.dispatch(fetchApplications());
  }, []);

  return <Provider store={storeRef.current}>{children}</Provider>;
}
