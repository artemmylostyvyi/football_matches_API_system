import React from 'react';
import Link from 'next/link';
import type { FormResult, StandingsRow } from '@football/shared';
import { TeamBadge } from '@/components/ui/TeamBadge';

const FORM_STYLES: Record<FormResult, { label: string; cls: string }> = {
  W: { label: 'В', cls: 'bg-emerald-500 text-white' },
  D: { label: 'Н', cls: 'bg-slate-400 text-white' },
  L: { label: 'П', cls: 'bg-rose-500 text-white' },
};

export function StandingsTable({ rows }: { rows: StandingsRow[] }) {
  if (rows.length === 0) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
        Турнірна таблиця порожня — додайте команди та зіграйте матчі.
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-slate-200 bg-slate-50 text-xs font-semibold tracking-wide text-slate-500 uppercase">
            <tr>
              <th className="w-12 px-4 py-3 text-center">#</th>
              <th className="px-4 py-3">Команда</th>
              <th className="px-3 py-3 text-center" title="Зіграні матчі">
                І
              </th>
              <th className="px-3 py-3 text-center" title="Перемоги">
                В
              </th>
              <th className="px-3 py-3 text-center" title="Нічиї">
                Н
              </th>
              <th className="px-3 py-3 text-center" title="Поразки">
                П
              </th>
              <th className="px-3 py-3 text-center" title="Забиті : Пропущені">
                М&apos;ячі
              </th>
              <th className="px-3 py-3 text-center" title="Різниця м'ячів">
                РМ
              </th>
              <th className="px-4 py-3 text-center font-bold text-slate-900">Очки</th>
              <th className="hidden px-4 py-3 sm:table-cell">Форма</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {rows.map((row, idx) => {
              const isTopZone = idx < 2;
              const isBottomZone = rows.length >= 5 && idx === rows.length - 1;

              return (
                <tr
                  key={row.team_id}
                  className="transition hover:bg-slate-50/80"
                >
                  <td className="relative px-4 py-3 text-center font-bold text-slate-700 tabular-nums">
                    {isTopZone && (
                      <span className="absolute top-1.5 bottom-1.5 left-0 w-1 rounded-r bg-emerald-500" />
                    )}
                    {isBottomZone && (
                      <span className="absolute top-1.5 bottom-1.5 left-0 w-1 rounded-r bg-rose-500" />
                    )}
                    {row.position}
                  </td>
                  <td className="px-4 py-3">
                    <Link
                      href={`/teams/${row.team_id}`}
                      className="flex items-center gap-3 font-semibold text-slate-900 hover:text-blue-600"
                    >
                      <TeamBadge shortName={row.short_name} color={row.primary_color} size="sm" />
                      <span>{row.team_name}</span>
                    </Link>
                  </td>
                  <td className="px-3 py-3 text-center text-slate-600 tabular-nums">{row.played}</td>
                  <td className="px-3 py-3 text-center text-emerald-700 font-medium tabular-nums">
                    {row.won}
                  </td>
                  <td className="px-3 py-3 text-center text-slate-600 tabular-nums">{row.drawn}</td>
                  <td className="px-3 py-3 text-center text-rose-600 tabular-nums">{row.lost}</td>
                  <td className="px-3 py-3 text-center text-slate-600 tabular-nums">
                    {row.goals_for}:{row.goals_against}
                  </td>
                  <td
                    className={`px-3 py-3 text-center font-semibold tabular-nums ${
                      row.goal_difference > 0
                        ? 'text-emerald-600'
                        : row.goal_difference < 0
                          ? 'text-rose-600'
                          : 'text-slate-500'
                    }`}
                  >
                    {row.goal_difference > 0 ? `+${row.goal_difference}` : row.goal_difference}
                  </td>
                  <td className="px-4 py-3 text-center text-base font-black text-slate-900 tabular-nums">
                    {row.points}
                  </td>
                  <td className="hidden px-4 py-3 sm:table-cell">
                    <div className="flex items-center gap-1">
                      {row.form.length > 0 ? (
                        row.form.map((res, i) => (
                          <span
                            key={i}
                            className={`inline-flex h-5 w-5 items-center justify-center rounded text-[10px] font-bold ${FORM_STYLES[res].cls}`}
                          >
                            {FORM_STYLES[res].label}
                          </span>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400">—</span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center gap-4 border-t border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm bg-emerald-500" /> Зона лідерів / кваліфікації
        </span>
        {rows.length >= 5 && (
          <span className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm bg-rose-500" /> Зона вибування
          </span>
        )}
      </div>
    </div>
  );
}
