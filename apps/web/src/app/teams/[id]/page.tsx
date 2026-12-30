'use client';

import { use, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, MapPin, Star, TrendingUp, Target, Shield } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { fetchTeamDetail, toggleFavoriteTeam } from '@/store/slices/teamsSlice';
import { TeamBadge } from '@/components/ui/TeamBadge';
import { MatchStatusBadge } from '@/components/ui/StatusBadge';
import { formatDateTime } from '@/lib/format';

export default function TeamDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: rawId } = use(params);
  const teamId = Number(rawId);

  const dispatch = useAppDispatch();
  const { selectedTeam, detailLoading, favoriteIds } = useAppSelector((s) => s.teams);

  useEffect(() => {
    if (Number.isFinite(teamId)) {
      void dispatch(fetchTeamDetail(teamId));
    }
  }, [dispatch, teamId]);

  if (detailLoading && !selectedTeam) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
        Завантаження профілю клубу...
      </div>
    );
  }

  if (!selectedTeam || selectedTeam.id !== teamId) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
        <p className="font-semibold text-slate-900">Команду не знайдено</p>
        <Link href="/teams" className="mt-3 inline-block text-sm font-semibold text-blue-600">
          ← До списку команд
        </Link>
      </div>
    );
  }

  const isFav = favoriteIds.includes(selectedTeam.id);
  const { stats } = selectedTeam;

  return (
    <div className="space-y-6">
      <Link
        href="/teams"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" /> Усі команди
      </Link>

      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-center gap-4">
            <TeamBadge
              shortName={selectedTeam.short_name}
              color={selectedTeam.primary_color}
              size="lg"
            />
            <div>
              <h1 className="text-2xl font-black text-slate-900 sm:text-3xl">
                {selectedTeam.name}
              </h1>
              <div className="mt-1 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                {selectedTeam.city && (
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="h-3.5 w-3.5" /> {selectedTeam.city}
                  </span>
                )}
                <span>Тренер: {selectedTeam.coach_email ?? 'не призначено'}</span>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => dispatch(toggleFavoriteTeam(selectedTeam.id))}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2 text-sm font-semibold transition ${
              isFav
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Star className={`h-4 w-4 ${isFav ? 'fill-amber-400 text-amber-500' : ''}`} />
            {isFav ? 'В обраних' : 'Додати в обрані'}
          </button>
        </div>

        <p className="mt-4 max-w-3xl text-sm text-slate-600">
          {selectedTeam.description ?? 'Опис клубу відсутній.'}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-slate-500">
              <span>Зіграно ігор</span>
              <Shield className="h-4 w-4 text-slate-400" />
            </div>
            <div className="tabular-nums mt-1 text-2xl font-black text-slate-900">
              {stats.played}
            </div>
            <div className="mt-1 text-xs text-slate-500">
              {stats.won}В • {stats.drawn}Н • {stats.lost}П
            </div>
          </div>

          <div className="rounded-2xl bg-emerald-50 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-emerald-700">
              <span>Відсоток перемог</span>
              <TrendingUp className="h-4 w-4 text-emerald-600" />
            </div>
            <div className="tabular-nums mt-1 text-2xl font-black text-emerald-900">
              {stats.win_rate}%
            </div>
            <div className="mt-1 text-xs text-emerald-700">У завершених матчах</div>
          </div>

          <div className="rounded-2xl bg-blue-50 p-4">
            <div className="flex items-center justify-between text-xs font-medium text-blue-700">
              <span>Забито / Пропущено</span>
              <Target className="h-4 w-4 text-blue-600" />
            </div>
            <div className="tabular-nums mt-1 text-2xl font-black text-blue-900">
              {stats.goals_for} : {stats.goals_against}
            </div>
            <div className="mt-1 text-xs text-blue-700">
              Різниця: {stats.goal_difference > 0 ? `+${stats.goal_difference}` : stats.goal_difference}
            </div>
          </div>

          <div className="rounded-2xl bg-slate-50 p-4">
            <div className="text-xs font-medium text-slate-500">Клубний код</div>
            <div className="mt-1 text-2xl font-black text-slate-900">{selectedTeam.short_name}</div>
            <div className="mt-1 text-xs text-slate-500">ID #{selectedTeam.id}</div>
          </div>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-bold text-slate-900">Останні та майбутні матчі</h2>
        {selectedTeam.recent_matches.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Історія матчів поки порожня.
          </div>
        ) : (
          selectedTeam.recent_matches.map((m) => (
            <div
              key={m.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
            >
              <div className="flex flex-wrap items-center gap-3">
                <MatchStatusBadge status={m.status} />
                <span className="text-xs font-medium text-slate-500">{m.tournament_name}</span>
              </div>
              <div className="flex items-center gap-2.5">
                <TeamBadge shortName={m.home_team_short_name} color={m.home_team_color} size="sm" />
                <span className="font-semibold text-slate-900">{m.home_team_name}</span>
                <span className="tabular-nums rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-black">
                  {m.home_score} : {m.away_score}
                </span>
                <span className="font-semibold text-slate-900">{m.away_team_name}</span>
                <TeamBadge shortName={m.away_team_short_name} color={m.away_team_color} size="sm" />
              </div>
              <span className="text-xs text-slate-400">{formatDateTime(m.match_date)}</span>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
