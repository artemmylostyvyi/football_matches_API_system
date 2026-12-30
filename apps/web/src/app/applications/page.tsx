'use client';

import { useState } from 'react';
import { CheckCircle2, XCircle, Send } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  setApplicationStatusFilter,
  submitApplication,
  updateApplicationStatus,
} from '@/store/slices/applicationsSlice';
import { fetchTournaments } from '@/store/slices/tournamentsSlice';
import { addToast } from '@/store/slices/uiSlice';
import { TeamBadge } from '@/components/ui/TeamBadge';
import { ApplicationStatusBadge } from '@/components/ui/StatusBadge';

export default function ApplicationsPage() {
  const dispatch = useAppDispatch();
  const { items, statusFilter, mutating } = useAppSelector((s) => s.applications);
  const tournaments = useAppSelector((s) => s.tournaments.items);
  const teams = useAppSelector((s) => s.teams.items);
  const user = useAppSelector((s) => s.auth.user);

  const isAdmin = user?.role === 'admin';
  const canSubmit = user?.role === 'admin' || user?.role === 'coach';

  const [tourId, setTourId] = useState<number | ''>('');
  const [teamId, setTeamId] = useState<number | ''>('');

  const filtered =
    statusFilter === 'all' ? items : items.filter((a) => a.status === statusFilter);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!tourId || !teamId) return;
    try {
      await dispatch(
        submitApplication({ tournament_id: Number(tourId), team_id: Number(teamId) }),
      ).unwrap();
      setTourId('');
      setTeamId('');
      dispatch(addToast({ tone: 'success', title: 'Заявку успішно подано!' }));
    } catch (err) {
      dispatch(
        addToast({
          tone: 'error',
          title: 'Не вдалося подати заявку',
          description: err instanceof Error ? err.message : undefined,
        }),
      );
    }
  }

  async function handleDecision(id: number, status: 'approved' | 'rejected') {
    try {
      await dispatch(updateApplicationStatus({ id, status })).unwrap();
      await dispatch(fetchTournaments());
      dispatch(
        addToast({
          tone: 'success',
          title: status === 'approved' ? 'Заявку схвалено' : 'Заявку відхилено',
        }),
      );
    } catch (err) {
      dispatch(
        addToast({
          tone: 'error',
          title: 'Помилка модерації',
          description: err instanceof Error ? err.message : undefined,
        }),
      );
    }
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-slate-900">Заявки на участь</h1>
        <p className="text-sm text-slate-600">
          Тренери подають клуби на турніри, а адміністратори схвалюють склад учасників перед
          генерацією сітки.
        </p>
      </div>

      {canSubmit && (
        <form
          onSubmit={handleSubmit}
          className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-xs sm:grid-cols-3"
        >
          <select
            required
            value={tourId}
            onChange={(e) => setTourId(e.target.value ? Number(e.target.value) : '')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Оберіть турнір...</option>
            {tournaments.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <select
            required
            value={teamId}
            onChange={(e) => setTeamId(e.target.value ? Number(e.target.value) : '')}
            className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
          >
            <option value="">Оберіть команду...</option>
            {teams.map((t) => (
              <option key={t.id} value={t.id}>
                {t.name}
              </option>
            ))}
          </select>

          <button
            type="submit"
            disabled={mutating}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Подати заявку
          </button>
        </form>
      )}

      <div className="flex flex-wrap gap-1.5">
        {(['all', 'pending', 'approved', 'rejected'] as const).map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => dispatch(setApplicationStatusFilter(st))}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              statusFilter === st
                ? 'bg-slate-900 text-white'
                : 'bg-white text-slate-700 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            {st === 'all'
              ? `Усі (${items.length})`
              : st === 'pending'
                ? 'На розгляді'
                : st === 'approved'
                  ? 'Схвалені'
                  : 'Відхилені'}
          </button>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((app) => (
          <div
            key={app.id}
            className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
          >
            <div className="flex items-center gap-3.5">
              <TeamBadge
                shortName={app.team_short_name}
                color={app.team_primary_color}
                size="md"
              />
              <div>
                <div className="font-bold text-slate-900">{app.team_name}</div>
                <div className="text-xs text-slate-500">
                  Турнір: <span className="font-medium text-slate-700">{app.tournament_name}</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <ApplicationStatusBadge status={app.status} />
              {isAdmin && app.status === 'pending' && (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => handleDecision(app.id, 'approved')}
                    className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                  >
                    <CheckCircle2 className="h-3.5 w-3.5" /> Схвалити
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDecision(app.id, 'rejected')}
                    className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                  >
                    <XCircle className="h-3.5 w-3.5" /> Відхилити
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
