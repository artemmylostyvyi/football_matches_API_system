'use client';

import Link from 'next/link';
import {
  Trophy,
  Shield,
  Calendar,
  ClipboardList,
  ArrowRight,
  GitBranch,
  Table2,
  Radio,
  Sparkles,
} from 'lucide-react';
import { useAppSelector } from '@/store/hooks';
import { TeamBadge } from '@/components/ui/TeamBadge';
import { FormatBadge, MatchStatusBadge } from '@/components/ui/StatusBadge';
import { formatDate, formatDateTime } from '@/lib/format';

export default function HomePage() {
  const tournaments = useAppSelector((s) => s.tournaments.items);
  const teams = useAppSelector((s) => s.teams.items);
  const matches = useAppSelector((s) => s.matches.items);
  const applications = useAppSelector((s) => s.applications.items);

  const liveMatches = matches.filter((m) => m.status === 'in_progress');
  const upcomingMatches = matches
    .filter((m) => m.status === 'scheduled' && m.home_team_id && m.away_team_id)
    .slice(0, 4);
  const pendingApps = applications.filter((a) => a.status === 'pending').length;

  const featuredCup = tournaments.find((t) => t.format === 'knockout') ?? tournaments[0];
  const featuredLeague = tournaments.find((t) => t.format === 'league');

  return (
    <div className="space-y-8">
      {/* Hero Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-slate-950 via-slate-900 to-blue-950 p-7 text-white shadow-xl sm:p-10">
        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-emerald-500/20 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-blue-500/20 blur-3xl" />

        <div className="relative grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-400/10 px-3 py-1 text-xs font-semibold text-emerald-300">
              <Sparkles className="h-3.5 w-3.5" />
              Next.js 15 • NestJS 11 • Redux Toolkit • PostgreSQL
            </span>
            <h1 className="mt-4 text-3xl font-black tracking-tight sm:text-4xl">
              Платформа футбольних турнірів та інтерактивних сіток
            </h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Створюйте кубки й чемпіонати, модеруйте заявки клубів, генеруйте сітки плей-оф одним
              кліком та спостерігайте за автоматичним просуванням переможців до фіналу.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {featuredCup && (
                <Link
                  href={`/tournaments/${featuredCup.id}`}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-bold text-slate-950 shadow-lg shadow-emerald-500/20 transition hover:bg-emerald-400"
                >
                  <GitBranch className="h-4 w-4" />
                  Відкрити сітку Кубка
                </Link>
              )}
              {featuredLeague && (
                <Link
                  href={`/tournaments/${featuredLeague.id}?tab=standings`}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-white/15"
                >
                  <Table2 className="h-4 w-4" />
                  Турнірна таблиця Ліги
                </Link>
              )}
            </div>
          </div>

          {/* LIVE Match Spotlight */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-white/10 bg-white/5 p-5 backdrop-blur">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wider text-emerald-400 uppercase">
                  <Radio className="h-4 w-4 animate-pulse" />
                  {liveMatches.length > 0 ? 'Зараз у прямому ефірі' : 'Найближчий матч'}
                </span>
                <Link
                  href="/matches"
                  className="text-xs font-semibold text-slate-300 hover:text-white"
                >
                  Усі матчі →
                </Link>
              </div>

              {(liveMatches[0] ?? upcomingMatches[0]) ? (
                (() => {
                  const spotlight = liveMatches[0] ?? upcomingMatches[0];
                  return (
                    <div className="mt-4">
                      <div className="text-xs text-slate-400">{spotlight.tournament_name}</div>
                      <div className="mt-3 grid grid-cols-[1fr_auto_1fr] items-center gap-3">
                        <div className="flex flex-col items-center gap-2 text-center">
                          <TeamBadge
                            shortName={spotlight.home_team_short_name}
                            color={spotlight.home_team_color}
                            size="lg"
                          />
                          <span className="text-xs font-semibold text-white">
                            {spotlight.home_team_name}
                          </span>
                        </div>
                        <div className="text-center">
                          <div className="tabular-nums text-3xl font-black text-white">
                            {spotlight.home_score} : {spotlight.away_score}
                          </div>
                          <div className="mt-1">
                            <MatchStatusBadge status={spotlight.status} />
                          </div>
                        </div>
                        <div className="flex flex-col items-center gap-2 text-center">
                          <TeamBadge
                            shortName={spotlight.away_team_short_name}
                            color={spotlight.away_team_color}
                            size="lg"
                          />
                          <span className="text-xs font-semibold text-white">
                            {spotlight.away_team_name}
                          </span>
                        </div>
                      </div>
                      <Link
                        href={`/tournaments/${spotlight.tournament_id}`}
                        className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl bg-white/10 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
                      >
                        Перейти до турніру <ArrowRight className="h-3.5 w-3.5" />
                      </Link>
                    </div>
                  );
                })()
              ) : (
                <p className="mt-4 text-sm text-slate-400">Завантаження матчів...</p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* KPI Metrics */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <Link
          href="/tournaments"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Турніри</span>
            <Trophy className="h-5 w-5 text-blue-600" />
          </div>
          <div className="tabular-nums mt-2 text-3xl font-black text-slate-900">
            {tournaments.length}
          </div>
          <p className="mt-1 text-xs text-slate-500 group-hover:text-blue-600">
            Сітки плей-оф і ліги →
          </p>
        </Link>

        <Link
          href="/teams"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Клуби</span>
            <Shield className="h-5 w-5 text-emerald-600" />
          </div>
          <div className="tabular-nums mt-2 text-3xl font-black text-slate-900">{teams.length}</div>
          <p className="mt-1 text-xs text-slate-500 group-hover:text-blue-600">
            Профілі та статистика →
          </p>
        </Link>

        <Link
          href="/matches"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Матчі</span>
            <Calendar className="h-5 w-5 text-indigo-600" />
          </div>
          <div className="tabular-nums mt-2 text-3xl font-black text-slate-900">
            {matches.length}
          </div>
          <p className="mt-1 text-xs text-slate-500 group-hover:text-blue-600">
            {liveMatches.length > 0 ? `${liveMatches.length} зараз у LIVE` : 'Розклад та результати'}{' '}
            →
          </p>
        </Link>

        <Link
          href="/applications"
          className="group rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-300"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-slate-500">Заявки на розгляді</span>
            <ClipboardList className="h-5 w-5 text-amber-500" />
          </div>
          <div className="tabular-nums mt-2 text-3xl font-black text-slate-900">{pendingApps}</div>
          <p className="mt-1 text-xs text-slate-500 group-hover:text-blue-600">
            Всього заявок: {applications.length} →
          </p>
        </Link>
      </section>

      {/* Active Tournaments & Upcoming Matches */}
      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Активні турніри</h2>
            <Link href="/tournaments" className="text-sm font-semibold text-blue-600 hover:underline">
              Дивитися всі
            </Link>
          </div>
          <div className="space-y-3">
            {tournaments.map((t) => (
              <Link
                key={t.id}
                href={`/tournaments/${t.id}`}
                className="block rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-300 hover:shadow-md"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-slate-900">{t.name}</h3>
                  <FormatBadge format={t.format} />
                </div>
                <p className="mt-1.5 text-sm text-slate-600">
                  {t.description ?? 'Опис турніру буде додано найближчим часом.'}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-4 text-xs font-medium text-slate-500">
                  <span>Період: {formatDate(t.start_date)}</span>
                  <span>•</span>
                  <span>Команд: {t.approved_teams_count ?? 0} / {t.max_teams}</span>
                  <span>•</span>
                  <span>Матчів: {t.matches_count ?? 0}</span>
                </div>
              </Link>
            ))}
          </div>
        </div>

        <div className="space-y-4 lg:col-span-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-slate-900">Найближчі поєдинки</h2>
            <Link href="/matches" className="text-sm font-semibold text-blue-600 hover:underline">
              Матч-центр
            </Link>
          </div>
          <div className="space-y-3">
            {upcomingMatches.map((m) => (
              <div
                key={m.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
              >
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span className="font-medium">{m.tournament_name}</span>
                  <span>{formatDateTime(m.match_date)}</span>
                </div>
                <div className="mt-3 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <TeamBadge shortName={m.home_team_short_name} color={m.home_team_color} size="sm" />
                    <span className="truncate text-sm font-semibold text-slate-900">
                      {m.home_team_name}
                    </span>
                  </div>
                  <span className="text-xs font-bold text-slate-400">VS</span>
                  <div className="flex min-w-0 items-center justify-end gap-2">
                    <span className="truncate text-sm font-semibold text-slate-900">
                      {m.away_team_name}
                    </span>
                    <TeamBadge shortName={m.away_team_short_name} color={m.away_team_color} size="sm" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
