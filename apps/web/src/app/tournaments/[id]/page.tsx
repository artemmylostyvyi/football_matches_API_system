'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowLeft,
  GitBranch,
  Table2,
  Calendar,
  ClipboardList,
  Trophy,
  CheckCircle2,
  XCircle,
  Edit3,
} from 'lucide-react';
import type { Match, MatchStatus } from '@football/shared';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  fetchTournamentBundle,
  generateTournamentBracket,
} from '@/store/slices/tournamentsSlice';
import { fetchMatches, updateMatchResult } from '@/store/slices/matchesSlice';
import {
  fetchApplications,
  submitApplication,
  updateApplicationStatus,
} from '@/store/slices/applicationsSlice';
import { addToast } from '@/store/slices/uiSlice';
import { TournamentBracketView } from '@/components/tournaments/TournamentBracket';
import { StandingsTable } from '@/components/tournaments/StandingsTable';
import { MatchScoreModal } from '@/components/tournaments/MatchScoreModal';
import {
  ApplicationStatusBadge,
  FormatBadge,
  MatchStatusBadge,
} from '@/components/ui/StatusBadge';
import { TeamBadge } from '@/components/ui/TeamBadge';
import { formatDate, formatDateTime } from '@/lib/format';

type TabKey = 'bracket' | 'standings' | 'matches' | 'applications';

export default function TournamentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id: rawId } = use(params);
  const tournamentId = Number(rawId);

  const dispatch = useAppDispatch();
  const { selectedTournament, bracket, standings, detailLoading, mutating } = useAppSelector(
    (s) => s.tournaments,
  );
  const allMatches = useAppSelector((s) => s.matches.items);
  const matchSaving = useAppSelector((s) => s.matches.mutating);
  const applications = useAppSelector((s) => s.applications.items);
  const teams = useAppSelector((s) => s.teams.items);
  const user = useAppSelector((s) => s.auth.user);

  const [activeTab, setActiveTab] = useState<TabKey>('bracket');
  const [editingMatch, setEditingMatch] = useState<Match | null>(null);
  const [selectedTeamId, setSelectedTeamId] = useState<number | ''>('');

  const isAdmin = user?.role === 'admin';
  const canApply = user?.role === 'admin' || user?.role === 'coach';

  useEffect(() => {
    if (!Number.isFinite(tournamentId)) return;
    void dispatch(fetchTournamentBundle(tournamentId));
    void dispatch(fetchMatches());
    void dispatch(fetchApplications());
  }, [dispatch, tournamentId]);

  useEffect(() => {
    if (selectedTournament?.format === 'league') {
      setActiveTab('standings');
    } else if (selectedTournament?.format === 'knockout') {
      setActiveTab('bracket');
    }
  }, [selectedTournament?.id, selectedTournament?.format]);

  const tournamentMatches = allMatches.filter((m) => m.tournament_id === tournamentId);
  const tournamentApps = applications.filter((a) => a.tournament_id === tournamentId);

  async function handleGenerateBracket(force = false) {
    try {
      await dispatch(generateTournamentBracket({ tournamentId, force })).unwrap();
      await dispatch(fetchMatches());
      dispatch(
        addToast({
          tone: 'success',
          title: 'Турнірну сітку згенеровано!',
          description: 'Команди автоматично посіяні по парах плей-оф.',
        }),
      );
    } catch (err) {
      dispatch(
        addToast({
          tone: 'error',
          title: 'Помилка генерації сітки',
          description: err instanceof Error ? err.message : undefined,
        }),
      );
    }
  }

  async function handleSaveScore(payload: {
    matchId: number;
    home_score: number;
    away_score: number;
    status: MatchStatus;
    winner_team_id?: number;
  }) {
    try {
      const res = await dispatch(updateMatchResult(payload)).unwrap();
      await Promise.all([
        dispatch(fetchTournamentBundle(tournamentId)),
        dispatch(fetchMatches()),
      ]);
      setEditingMatch(null);
      dispatch(
        addToast({
          tone: 'success',
          title: res.advancedToMatchId
            ? 'Переможець пройшов до наступного раунду!'
            : 'Рахунок оновлено',
          description: res.message,
        }),
      );
    } catch (err) {
      dispatch(
        addToast({
          tone: 'error',
          title: 'Не вдалося зберегти результат',
          description: err instanceof Error ? err.message : undefined,
        }),
      );
    }
  }

  async function handleSubmitApplication(e: React.FormEvent) {
    e.preventDefault();
    if (!selectedTeamId) return;
    try {
      await dispatch(
        submitApplication({ tournament_id: tournamentId, team_id: Number(selectedTeamId) }),
      ).unwrap();
      setSelectedTeamId('');
      dispatch(addToast({ tone: 'success', title: 'Заявку подано!' }));
    } catch (err) {
      dispatch(
        addToast({
          tone: 'error',
          title: 'Помилка подачі заявки',
          description: err instanceof Error ? err.message : undefined,
        }),
      );
    }
  }

  async function handleAppStatus(id: number, status: 'approved' | 'rejected') {
    try {
      await dispatch(updateApplicationStatus({ id, status })).unwrap();
      await dispatch(fetchTournamentBundle(tournamentId));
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
          title: 'Помилка оновлення заявки',
          description: err instanceof Error ? err.message : undefined,
        }),
      );
    }
  }

  if (detailLoading && !selectedTournament) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
        Завантаження арени турніру...
      </div>
    );
  }

  if (!selectedTournament || !bracket) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
        <p className="text-base font-semibold text-slate-900">Турнір не знайдено</p>
        <Link href="/tournaments" className="mt-3 inline-block text-sm font-semibold text-blue-600">
          ← Повернутися до списку турнірів
        </Link>
      </div>
    );
  }

  const tabs: Array<{ key: TabKey; label: string; icon: typeof GitBranch; count?: number }> = [
    { key: 'bracket', label: 'Сітка плей-оф', icon: GitBranch, count: bracket.total_matches },
    { key: 'standings', label: 'Таблиця', icon: Table2, count: standings.length },
    { key: 'matches', label: 'Матчі', icon: Calendar, count: tournamentMatches.length },
    { key: 'applications', label: 'Заявки', icon: ClipboardList, count: tournamentApps.length },
  ];

  return (
    <div className="space-y-6">
      <Link
        href="/tournaments"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-slate-900"
      >
        <ArrowLeft className="h-4 w-4" />
        Усі турніри
      </Link>

      {/* Заголовок турніру */}
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2.5">
              <FormatBadge format={selectedTournament.format} />
              <span className="text-xs font-medium text-slate-500">
                {formatDate(selectedTournament.start_date)} — {formatDate(selectedTournament.end_date)}
              </span>
            </div>
            <h1 className="mt-3 text-2xl font-black text-slate-900 sm:text-3xl">
              {selectedTournament.name}
            </h1>
            <p className="mt-1.5 max-w-3xl text-sm text-slate-600">
              {selectedTournament.description}
            </p>
          </div>

          {bracket.champion && (
            <div className="flex items-center gap-3 rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3">
              <Trophy className="h-7 w-7 text-amber-500" />
              <div>
                <div className="text-[11px] font-bold text-amber-700 uppercase">Чемпіон</div>
                <div className="text-sm font-extrabold text-slate-900">{bracket.champion.name}</div>
              </div>
            </div>
          )}
        </div>

        {/* Вкладки */}
        <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-100 pt-5">
          {tabs.map(({ key, label, icon: Icon, count }) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveTab(key)}
              className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-sm font-semibold transition ${
                activeTab === key
                  ? 'bg-slate-900 text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{label}</span>
              {count !== undefined && (
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] ${
                    activeTab === key ? 'bg-white/20 text-white' : 'bg-white text-slate-600'
                  }`}
                >
                  {count}
                </span>
              )}
            </button>
          ))}
        </div>
      </section>

      {/* Вміст активної вкладки */}
      {activeTab === 'bracket' && (
        <TournamentBracketView
          bracket={bracket}
          canManage={isAdmin}
          generating={mutating}
          onGenerateBracket={handleGenerateBracket}
          onEditMatch={setEditingMatch}
        />
      )}

      {activeTab === 'standings' && <StandingsTable rows={standings} />}

      {activeTab === 'matches' && (
        <div className="space-y-3">
          {tournamentMatches.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
              Матчів у цьому турнірі ще немає.
            </div>
          ) : (
            tournamentMatches.map((m) => (
              <div
                key={m.id}
                className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex flex-wrap items-center gap-4">
                  <MatchStatusBadge status={m.status} />
                  <div className="flex items-center gap-2.5">
                    <TeamBadge shortName={m.home_team_short_name} color={m.home_team_color} size="sm" />
                    <span className="font-semibold text-slate-900">
                      {m.home_team_name ?? 'TBD'}
                    </span>
                    <span className="tabular-nums rounded-lg bg-slate-100 px-2.5 py-1 text-sm font-black text-slate-900">
                      {m.home_score} : {m.away_score}
                    </span>
                    <span className="font-semibold text-slate-900">
                      {m.away_team_name ?? 'TBD'}
                    </span>
                    <TeamBadge shortName={m.away_team_short_name} color={m.away_team_color} size="sm" />
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500">{formatDateTime(m.match_date)}</span>
                  {isAdmin && m.home_team_id && m.away_team_id && (
                    <button
                      type="button"
                      onClick={() => setEditingMatch(m)}
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
                    >
                      <Edit3 className="h-3.5 w-3.5" />
                      Рахунок
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {activeTab === 'applications' && (
        <div className="space-y-4">
          {canApply && (
            <form
              onSubmit={handleSubmitApplication}
              className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4"
            >
              <select
                value={selectedTeamId}
                onChange={(e) => setSelectedTeamId(e.target.value ? Number(e.target.value) : '')}
                className="flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                required
              >
                <option value="">Оберіть команду для подачі заявки...</option>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.short_name})
                  </option>
                ))}
              </select>
              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Подати заявку
              </button>
            </form>
          )}

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {tournamentApps.map((app) => (
              <div
                key={app.id}
                className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4"
              >
                <div className="flex items-center gap-3">
                  <TeamBadge
                    shortName={app.team_short_name}
                    color={app.team_primary_color}
                    size="md"
                  />
                  <div>
                    <div className="font-bold text-slate-900">{app.team_name}</div>
                    <div className="mt-0.5">
                      <ApplicationStatusBadge status={app.status} />
                    </div>
                  </div>
                </div>

                {isAdmin && app.status === 'pending' && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleAppStatus(app.id, 'approved')}
                      className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Схвалити
                    </button>
                    <button
                      type="button"
                      onClick={() => handleAppStatus(app.id, 'rejected')}
                      className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100"
                    >
                      <XCircle className="h-3.5 w-3.5" /> Відхилити
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Модалка редагування рахунку */}
      {editingMatch && (
        <MatchScoreModal
          match={editingMatch}
          saving={matchSaving}
          onClose={() => setEditingMatch(null)}
          onSave={handleSaveScore}
        />
      )}
    </div>
  );
}
