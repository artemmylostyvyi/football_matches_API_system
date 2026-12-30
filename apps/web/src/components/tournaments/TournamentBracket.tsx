'use client';

import React from 'react';
import { Trophy, Sparkles, Check, Edit3, GitBranch, RefreshCw } from 'lucide-react';
import type { Match, TournamentBracket } from '@football/shared';
import { TeamBadge } from '@/components/ui/TeamBadge';
import { MatchStatusBadge } from '@/components/ui/StatusBadge';
import { formatDateTime } from '@/lib/format';

interface TournamentBracketProps {
  bracket: TournamentBracket;
  canManage: boolean;
  generating?: boolean;
  onGenerateBracket?: (force?: boolean) => void;
  onEditMatch?: (match: Match) => void;
}

export function TournamentBracketView({
  bracket,
  canManage,
  generating = false,
  onGenerateBracket,
  onEditMatch,
}: TournamentBracketProps) {
  const hasRounds = bracket.rounds.length > 0;
  const progressPct =
    bracket.total_matches > 0
      ? Math.round((bracket.completed_matches / bracket.total_matches) * 100)
      : 0;

  if (!hasRounds) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600">
          <GitBranch className="h-7 w-7" />
        </div>
        <h3 className="mt-4 text-lg font-bold text-slate-900">Турнірна сітка ще не сформована</h3>
        <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
          Схваліть щонайменше 2 заявки команд і згенеруйте автоматичну сітку плей-оф із класичним
          посівом та автопросуванням переможців.
        </p>
        {canManage && onGenerateBracket ? (
          <button
            type="button"
            disabled={generating}
            onClick={() => onGenerateBracket(false)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:opacity-50"
          >
            <Sparkles className="h-4 w-4" />
            {generating ? 'Генерація сітки...' : 'Згенерувати сітку плей-оф'}
          </button>
        ) : (
          <p className="mt-4 text-xs font-medium text-slate-400">
            Увійдіть як адміністратор, щоб згенерувати сітку.
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Панель прогресу сітки */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
        <div className="flex items-center gap-4">
          <div>
            <div className="text-xs font-medium text-slate-500">Прогрес плей-оф</div>
            <div className="mt-0.5 text-sm font-bold text-slate-900 tabular-nums">
              {bracket.completed_matches} / {bracket.total_matches} матчів завершено ({progressPct}
              %)
            </div>
          </div>
          <div className="hidden h-2.5 w-44 overflow-hidden rounded-full bg-slate-100 sm:block">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-600 to-emerald-500 transition-all duration-500"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>

        {canManage && onGenerateBracket && (
          <button
            type="button"
            disabled={generating}
            onClick={() => onGenerateBracket(true)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${generating ? 'animate-spin' : ''}`} />
            Перегенерувати сітку
          </button>
        )}
      </div>

      {/* Горизонтальна інтерактивна сітка */}
      <div className="bracket-scroll overflow-x-auto rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950 p-6 shadow-xl">
        <div className="flex min-w-max items-stretch gap-8">
          {bracket.rounds.map((round, roundIdx) => {
            const isLastRound = roundIdx === bracket.rounds.length - 1;
            return (
              <div key={round.round} className="flex w-72 flex-col">
                {/* Заголовок раунду */}
                <div className="mb-5 flex items-center justify-between rounded-xl border border-slate-800 bg-slate-900/90 px-3.5 py-2">
                  <span className="text-xs font-bold tracking-wider text-emerald-400 uppercase">
                    {round.label}
                  </span>
                  <span className="rounded-md bg-slate-800 px-2 py-0.5 text-[11px] font-semibold text-slate-300">
                    Раунд {round.round}
                  </span>
                </div>

                {/* Картки матчів, рівномірно вирівняні по висоті дерева */}
                <div className="flex flex-1 flex-col justify-around gap-5">
                  {round.matches.map((match) => {
                    const homeWon =
                      match.status === 'finished' &&
                      match.winner_team_id !== null &&
                      match.winner_team_id === match.home_team_id;
                    const awayWon =
                      match.status === 'finished' &&
                      match.winner_team_id !== null &&
                      match.winner_team_id === match.away_team_id;
                    const bothTeamsReady =
                      match.home_team_id !== null && match.away_team_id !== null;

                    return (
                      <div key={match.id} className="relative flex items-center">
                        <div
                          className={`w-full overflow-hidden rounded-xl border transition ${
                            match.status === 'in_progress'
                              ? 'border-emerald-500/70 bg-slate-900 shadow-lg shadow-emerald-500/10'
                              : match.stage === 'final'
                                ? 'border-amber-400/50 bg-slate-900 shadow-lg shadow-amber-500/10'
                                : 'border-slate-700/80 bg-slate-900/90 hover:border-slate-600'
                          }`}
                        >
                          {/* Шапка картки матчу */}
                          <div className="flex items-center justify-between border-b border-slate-800 bg-slate-950/60 px-3 py-1.5">
                            <span className="text-[11px] font-medium text-slate-400">
                              Матч #{match.bracket_slot ?? match.id} •{' '}
                              {formatDateTime(match.match_date)}
                            </span>
                            <MatchStatusBadge status={match.status} />
                          </div>

                          {/* Команда 1 (Господарі) */}
                          <div
                            className={`flex items-center justify-between gap-2 px-3 py-2.5 ${
                              homeWon ? 'bg-emerald-500/15' : ''
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <TeamBadge
                                shortName={match.home_team_short_name}
                                color={match.home_team_color}
                                size="sm"
                              />
                              <span
                                className={`truncate text-sm ${
                                  match.home_team_name
                                    ? homeWon
                                      ? 'font-bold text-white'
                                      : 'font-medium text-slate-200'
                                    : 'italic text-slate-500'
                                }`}
                              >
                                {match.home_team_name ?? 'Очікується переможець'}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {homeWon && <Check className="h-3.5 w-3.5 text-emerald-400" />}
                              <span
                                className={`tabular-nums min-w-[22px] rounded px-1.5 py-0.5 text-center text-sm font-black ${
                                  homeWon
                                    ? 'bg-emerald-500 text-slate-950'
                                    : 'bg-slate-800 text-slate-200'
                                }`}
                              >
                                {match.status === 'scheduled' && match.home_team_id === null
                                  ? '–'
                                  : match.home_score}
                              </span>
                            </div>
                          </div>

                          <div className="h-px bg-slate-800" />

                          {/* Команда 2 (Гості) */}
                          <div
                            className={`flex items-center justify-between gap-2 px-3 py-2.5 ${
                              awayWon ? 'bg-emerald-500/15' : ''
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              <TeamBadge
                                shortName={match.away_team_short_name}
                                color={match.away_team_color}
                                size="sm"
                              />
                              <span
                                className={`truncate text-sm ${
                                  match.away_team_name
                                    ? awayWon
                                      ? 'font-bold text-white'
                                      : 'font-medium text-slate-200'
                                    : 'italic text-slate-500'
                                }`}
                              >
                                {match.away_team_name ?? 'Очікується переможець'}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              {awayWon && <Check className="h-3.5 w-3.5 text-emerald-400" />}
                              <span
                                className={`tabular-nums min-w-[22px] rounded px-1.5 py-0.5 text-center text-sm font-black ${
                                  awayWon
                                    ? 'bg-emerald-500 text-slate-950'
                                    : 'bg-slate-800 text-slate-200'
                                }`}
                              >
                                {match.status === 'scheduled' && match.away_team_id === null
                                  ? '–'
                                  : match.away_score}
                              </span>
                            </div>
                          </div>

                          {/* Дія адміністратора для редагування рахунку */}
                          {canManage && bothTeamsReady && onEditMatch && (
                            <div className="border-t border-slate-800 bg-slate-950/70 px-3 py-1.5 text-right">
                              <button
                                type="button"
                                onClick={() => onEditMatch(match)}
                                className="inline-flex items-center gap-1 text-xs font-semibold text-blue-400 transition hover:text-blue-300"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                                Оновити рахунок
                              </button>
                            </div>
                          )}
                        </div>

                        {/* Горизонтальна лінія-конектор до наступного раунду */}
                        {!isLastRound && (
                          <div
                            aria-hidden="true"
                            className="h-0.5 w-8 shrink-0 bg-gradient-to-r from-slate-600 to-emerald-500/50"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}

          {/* Блок Чемпіона турніру */}
          <div className="flex w-64 flex-col">
            <div className="mb-5 flex items-center justify-center gap-1.5 rounded-xl border border-amber-500/30 bg-amber-500/10 px-3.5 py-2">
              <Trophy className="h-4 w-4 text-amber-400" />
              <span className="text-xs font-bold tracking-wider text-amber-300 uppercase">
                Чемпіон
              </span>
            </div>

            <div className="flex flex-1 items-center">
              <div
                className={`w-full rounded-2xl border p-6 text-center transition ${
                  bracket.champion
                    ? 'border-amber-400/70 bg-gradient-to-b from-amber-500/20 to-slate-900 shadow-lg shadow-amber-500/15'
                    : 'border-slate-800 bg-slate-900/60'
                }`}
              >
                <div
                  className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${
                    bracket.champion
                      ? 'bg-amber-400 text-slate-950 shadow-md shadow-amber-400/30'
                      : 'bg-slate-800 text-slate-500'
                  }`}
                >
                  <Trophy className="h-7 w-7" />
                </div>

                {bracket.champion ? (
                  <>
                    <div className="mt-4 flex justify-center">
                      <TeamBadge
                        shortName={bracket.champion.short_name}
                        color={bracket.champion.primary_color}
                        size="lg"
                      />
                    </div>
                    <h4 className="mt-3 text-lg font-extrabold text-white">
                      {bracket.champion.name}
                    </h4>
                    <p className="mt-1 text-xs font-medium text-amber-300">
                      Володар трофею • {bracket.tournament_name}
                    </p>
                  </>
                ) : (
                  <>
                    <h4 className="mt-4 text-sm font-bold text-slate-300">Переможець фіналу</h4>
                    <p className="mt-1 text-xs text-slate-500">
                      Завершіть усі раунди плей-оф, щоб визначити чемпіона
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
