'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Edit3, Plus, ExternalLink } from 'lucide-react';
import type { Match, MatchStatus } from '@football/shared';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  createMatch,
  fetchMatches,
  setMatchStatusFilter,
  setMatchTournamentFilter,
  updateMatchResult,
} from '@/store/slices/matchesSlice';
import { addToast } from '@/store/slices/uiSlice';
import { TeamBadge } from '@/components/ui/TeamBadge';
import { MatchStatusBadge } from '@/components/ui/StatusBadge';
import { MatchScoreModal } from '@/components/tournaments/MatchScoreModal';
import { formatDateTime } from '@/lib/format';

export default function MatchesPage() {
  const dispatch = useAppDispatch();
  const { items, statusFilter, tournamentFilter, mutating } = useAppSelector((s) => s.matches);
  const tournaments = useAppSelector((s) => s.tournaments.items);
  const teams = useAppSelector((s) => s.teams.items);
  const user = useAppSelector((s) => s.auth.user);

  const isAdmin = user?.role === 'admin';

  const [editingMatch, setEditingMatch] = useState<Match | null>(null);
  const [showCreate, setShowCreate] = useState(false);
  const [tourId, setTourId] = useState<number | ''>('');
  const [homeId, setHomeId] = useState<number | ''>('');
  const [awayId, setAwayId] = useState<number | ''>('');

  const filtered = items.filter((m) => {
    const okStatus = statusFilter === 'all' || m.status === statusFilter;
    const okTour = tournamentFilter === 'all' || m.tournament_id === tournamentFilter;
    return okStatus && okTour;
  });

  async function handleSaveScore(payload: {
    matchId: number;
    home_score: number;
    away_score: number;
    status: MatchStatus;
    winner_team_id?: number;
  }) {
    try {
      const res = await dispatch(updateMatchResult(payload)).unwrap();
      await dispatch(fetchMatches());
      setEditingMatch(null);
      dispatch(addToast({ tone: 'success', title: 'Результат збережено', description: res.message }));
    } catch (err) {
      dispatch(
        addToast({
          tone: 'error',
          title: 'Помилка оновлення',
          description: err instanceof Error ? err.message : undefined,
        }),
      );
    }
  }

  async function handleCreateMatch(e: React.FormEvent) {
    e.preventDefault();
    if (!tourId || !homeId || !awayId) return;
    try {
      await dispatch(
        createMatch({
          tournament_id: Number(tourId),
          home_team_id: Number(homeId),
          away_team_id: Number(awayId),
        }),
      ).unwrap();
      setShowCreate(false);
      setTourId('');
      setHomeId('');
      setAwayId('');
      dispatch(addToast({ tone: 'success', title: 'Матч додано до розкладу!' }));
    } catch (err) {
      dispatch(
        addToast({
          tone: 'error',
          title: 'Не вдалося створити матч',
          description: err instanceof Error ? err.message : undefined,
        }),
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Матч-центр</h1>
          <p className="text-sm text-slate-600">
            Розклад, результати в реальному часі та редагування рахунку для адміністраторів.
          </p>
        </div>

        {isAdmin && (
          <button
            type="button"
            onClick={() => setShowCreate((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Призначити матч
          </button>
        )}
      </div>

      {showCreate && isAdmin && (
        <form
          onSubmit={handleCreateMatch}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-blue-200 bg-white p-5 sm:grid-cols-4"
        >
          <select
            required
            value={tourId}
            onChange={(e) => setTourId(e.target.value ? Number(e.target.value) : '')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Турнір...</option>
            {tournaments.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <select
            required
            value={homeId}
            onChange={(e) => setHomeId(e.target.value ? Number(e.target.value) : '')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Господарі...</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <select
            required
            value={awayId}
            onChange={(e) => setAwayId(e.target.value ? Number(e.target.value) : '')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Гості...</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>
          <button
            type="submit"
            disabled={mutating}
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
          >
            Створити матч
          </button>
        </form>
      )}

      {/* Фільтри */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5">
        <div className="flex flex-wrap gap-1.5">
          {(['all', 'in_progress', 'scheduled', 'finished'] as const).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => dispatch(setMatchStatusFilter(st))}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                statusFilter === st
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {st === 'all'
                ? 'Усі'
                : st === 'in_progress'
                  ? 'LIVE'
                  : st === 'scheduled'
                    ? 'Заплановані'
                    : 'Завершені'}
            </button>
          ))}
        </div>

        <select
          value={tournamentFilter}
          onChange={(e) =>
            dispatch(
              setMatchTournamentFilter(e.target.value === 'all' ? 'all' : Number(e.target.value)),
            )
          }
          className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700"
        >
          <option value="all">Усі турніри</option>
          {tournaments.map((t) => (
            <option key={t.id} value={t.id}>
              {t.name}
            </option>
          ))}
        </select>
      </div>

      {/* Список матчів */}
      <div className="space-y-3">
        {filtered.map((m) => (
          <div
            key={m.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs transition hover:border-slate-300"
          >
            <div className="min-w-[180px]">
              <Link
                href={`/tournaments/${m.tournament_id}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
              >
                {m.tournament_name ?? `Турнір #${m.tournament_id}`}
                <ExternalLink className="h-3 w-3" />
              </Link>
              <div className="mt-1 flex items-center gap-2">
                <MatchStatusBadge status={m.status} />
                <span className="text-xs text-slate-400">{formatDateTime(m.match_date)}</span>
              </div>
            </div>

            <div className="flex flex-1 items-center justify-center gap-3">
              <div className="flex items-center justify-end gap-2 text-right">
                <span className="text-sm font-bold text-slate-900">
                  {m.home_team_name ?? 'TBD'}
                </span>
                <TeamBadge shortName={m.home_team_short_name} color={m.home_team_color} size="sm" />
              </div>

              <span className="tabular-nums rounded-xl bg-slate-900 px-3 py-1 text-base font-black text-white">
                {m.home_score} : {m.away_score}
              </span>

              <div className="flex items-center gap-2">
                <TeamBadge shortName={m.away_team_short_name} color={m.away_team_color} size="sm" />
                <span className="text-sm font-bold text-slate-900">
                  {m.away_team_name ?? 'TBD'}
                </span>
              </div>
            </div>

            <div className="flex items-center justify-end min-w-[120px]">
              {isAdmin && m.home_team_id && m.away_team_id ? (
                <button
                  type="button"
                  onClick={() => setEditingMatch(m)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                >
                  <Edit3 className="h-3.5 w-3.5" />
                  Рахунок
                </button>
              ) : (
                <span className="text-xs text-slate-400">#{m.id}</span>
              )}
            </div>
          </div>
        ))}
      </div>

      {editingMatch && (
        <MatchScoreModal
          match={editingMatch}
          saving={mutating}
          onClose={() => setEditingMatch(null)}
          onSave={handleSaveScore}
        />
      )}
    </div>
  );
}
