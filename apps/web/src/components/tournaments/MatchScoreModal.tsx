'use client';

import { useState } from 'react';
import { X, Trophy } from 'lucide-react';
import type { Match, MatchStatus } from '@football/shared';
import { TeamBadge } from '@/components/ui/TeamBadge';

interface MatchScoreModalProps {
  match: Match;
  saving: boolean;
  onClose: () => void;
  onSave: (payload: {
    matchId: number;
    home_score: number;
    away_score: number;
    status: MatchStatus;
    winner_team_id?: number;
  }) => Promise<void>;
}

export function MatchScoreModal({ match, saving, onClose, onSave }: MatchScoreModalProps) {
  const [homeScore, setHomeScore] = useState(match.home_score);
  const [awayScore, setAwayScore] = useState(match.away_score);
  const [status, setStatus] = useState<MatchStatus>(match.status);
  const [penaltyWinnerId, setPenaltyWinnerId] = useState<number | ''>(match.winner_team_id ?? '');

  const isKnockoutDraw =
    match.round !== null && status === 'finished' && homeScore === awayScore;

  const canSubmit =
    !saving && (!isKnockoutDraw || (penaltyWinnerId !== '' && Number(penaltyWinnerId) > 0));

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!canSubmit) return;

    await onSave({
      matchId: match.id,
      home_score: homeScore,
      away_score: awayScore,
      status,
      winner_team_id: isKnockoutDraw && penaltyWinnerId ? Number(penaltyWinnerId) : undefined,
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-2xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-900">Оновити результат матчу</h3>
            <p className="text-xs text-slate-500">
              {match.tournament_name ?? `Турнір #${match.tournament_id}`}
              {match.round ? ' • Плей-оф (авто-просування переможця)' : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl bg-slate-50 p-4">
            <div className="flex flex-col items-center gap-2 text-center">
              <TeamBadge
                shortName={match.home_team_short_name}
                color={match.home_team_color}
                size="md"
              />
              <span className="text-xs font-semibold text-slate-800">
                {match.home_team_name ?? 'Господарі'}
              </span>
              <input
                type="number"
                min={0}
                max={99}
                value={homeScore}
                onChange={(e) => setHomeScore(Math.max(0, Number(e.target.value)))}
                className="tabular-nums w-16 rounded-lg border border-slate-300 bg-white py-1.5 text-center text-xl font-black text-slate-900"
              />
            </div>

            <span className="text-xl font-bold text-slate-400">:</span>

            <div className="flex flex-col items-center gap-2 text-center">
              <TeamBadge
                shortName={match.away_team_short_name}
                color={match.away_team_color}
                size="md"
              />
              <span className="text-xs font-semibold text-slate-800">
                {match.away_team_name ?? 'Гості'}
              </span>
              <input
                type="number"
                min={0}
                max={99}
                value={awayScore}
                onChange={(e) => setAwayScore(Math.max(0, Number(e.target.value)))}
                className="tabular-nums w-16 rounded-lg border border-slate-300 bg-white py-1.5 text-center text-xl font-black text-slate-900"
              />
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Статус матчу</label>
            <div className="grid grid-cols-3 gap-2">
              {(['scheduled', 'in_progress', 'finished'] as MatchStatus[]).map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setStatus(s)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition ${
                    status === s
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {s === 'scheduled' ? 'Заплановано' : s === 'in_progress' ? 'LIVE' : 'Завершено'}
                </button>
              ))}
            </div>
          </div>

          {isKnockoutDraw && (
            <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-amber-900">
                <Trophy className="h-4 w-4 text-amber-600" />
                Нічия у плей-оф! Оберіть переможця по пенальті:
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {match.home_team_id && (
                  <button
                    type="button"
                    onClick={() => setPenaltyWinnerId(match.home_team_id!)}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                      penaltyWinnerId === match.home_team_id
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-amber-300 bg-white text-slate-800'
                    }`}
                  >
                    {match.home_team_name}
                  </button>
                )}
                {match.away_team_id && (
                  <button
                    type="button"
                    onClick={() => setPenaltyWinnerId(match.away_team_id!)}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold ${
                      penaltyWinnerId === match.away_team_id
                        ? 'border-emerald-600 bg-emerald-600 text-white'
                        : 'border-amber-300 bg-white text-slate-800'
                    }`}
                  >
                    {match.away_team_name}
                  </button>
                )}
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Скасувати
            </button>
            <button
              type="submit"
              disabled={!canSubmit}
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? 'Збереження...' : 'Зберегти результат'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
