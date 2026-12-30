import React from 'react';
import {
  APPLICATION_STATUS_LABELS_UK,
  FORMAT_LABELS_UK,
  MATCH_STATUS_LABELS_UK,
  ROLE_LABELS_UK,
  type ApplicationStatus,
  type MatchStatus,
  type TournamentFormat,
  type UserRole,
} from '@football/shared';

export function MatchStatusBadge({ status }: { status: MatchStatus }) {
  if (status === 'in_progress') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-2.5 py-0.5 text-xs font-semibold text-emerald-800">
        <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
        {MATCH_STATUS_LABELS_UK[status]}
      </span>
    );
  }

  if (status === 'finished') {
    return (
      <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
        {MATCH_STATUS_LABELS_UK[status]}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center rounded-full bg-blue-50 px-2.5 py-0.5 text-xs font-semibold text-blue-700">
      {MATCH_STATUS_LABELS_UK[status]}
    </span>
  );
}

export function FormatBadge({ format }: { format: TournamentFormat }) {
  const styles: Record<TournamentFormat, string> = {
    knockout: 'bg-indigo-50 text-indigo-700 border-indigo-200',
    league: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    hybrid: 'bg-amber-50 text-amber-700 border-amber-200',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${styles[format]}`}
    >
      {FORMAT_LABELS_UK[format]}
    </span>
  );
}

export function ApplicationStatusBadge({ status }: { status: ApplicationStatus }) {
  const styles: Record<ApplicationStatus, string> = {
    approved: 'bg-emerald-100 text-emerald-800',
    pending: 'bg-amber-100 text-amber-800',
    rejected: 'bg-rose-100 text-rose-800',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${styles[status]}`}
    >
      {APPLICATION_STATUS_LABELS_UK[status]}
    </span>
  );
}

export function RoleBadge({ role }: { role: UserRole }) {
  const styles: Record<UserRole, string> = {
    admin: 'bg-rose-500/20 text-rose-200 border-rose-400/30',
    coach: 'bg-blue-500/20 text-blue-200 border-blue-400/30',
    fan: 'bg-emerald-500/20 text-emerald-200 border-emerald-400/30',
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${styles[role]}`}
    >
      {ROLE_LABELS_UK[role]}
    </span>
  );
}
