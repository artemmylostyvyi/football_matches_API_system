'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Plus, Search, Trophy, Calendar, Users } from 'lucide-react';
import type { TournamentFormat } from '@football/shared';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  createTournament,
  setFormatFilter,
  setSearchQuery,
} from '@/store/slices/tournamentsSlice';
import { addToast } from '@/store/slices/uiSlice';
import { FormatBadge } from '@/components/ui/StatusBadge';
import { formatDate } from '@/lib/format';

export default function TournamentsPage() {
  const dispatch = useAppDispatch();
  const { items, searchQuery, formatFilter, mutating } = useAppSelector((s) => s.tournaments);
  const user = useAppSelector((s) => s.auth.user);

  const canCreate = user?.role === 'admin' || user?.role === 'coach';

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [format, setFormat] = useState<TournamentFormat>('knockout');
  const [maxTeams, setMaxTeams] = useState(8);
  const [startDate, setStartDate] = useState('2026-07-01');

  const filtered = items.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description ?? '').toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFormat = formatFilter === 'all' || t.format === formatFilter;
    return matchesSearch && matchesFormat;
  });

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await dispatch(
        createTournament({
          name: name.trim(),
          description: description.trim() || undefined,
          format,
          max_teams: maxTeams,
          start_date: startDate || undefined,
        }),
      ).unwrap();
      dispatch(addToast({ tone: 'success', title: 'Турнір створено!', description: name.trim() }));
      setName('');
      setDescription('');
      setShowForm(false);
    } catch (err) {
      dispatch(
        addToast({
          tone: 'error',
          title: 'Не вдалося створити турнір',
          description: err instanceof Error ? err.message : undefined,
        }),
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Турніри</h1>
          <p className="text-sm text-slate-600">
            Оберіть турнір, щоб переглянути інтерактивну сітку плей-оф або турнірну таблицю.
          </p>
        </div>

        {canCreate ? (
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-700"
          >
            <Plus className="h-4 w-4" />
            Новий турнір
          </button>
        ) : (
          <Link
            href="/login"
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            Увійдіть як Admin/Coach для створення
          </Link>
        )}
      </div>

      {/* Форма створення */}
      {showForm && canCreate && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-blue-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-base font-bold text-slate-900">Створити турнір</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Назва</label>
              <input
                type="text"
                required
                minLength={3}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Наприклад: Осінній Кубок Києва 2026"
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Формат</label>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as TournamentFormat)}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value="knockout">Плей-оф (сітка)</option>
                  <option value="league">Ліга (таблиця)</option>
                  <option value="hybrid">Групи + Плей-оф</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">Макс. команд</label>
                <select
                  value={maxTeams}
                  onChange={(e) => setMaxTeams(Number(e.target.value))}
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm"
                >
                  <option value={4}>4 команди</option>
                  <option value={8}>8 команд</option>
                  <option value={16}>16 команд</option>
                </select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Опис</label>
              <input
                type="text"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Короткий опис регламенту..."
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700">Дата старту</label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div className="mt-4 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600"
            >
              Скасувати
            </button>
            <button
              type="submit"
              disabled={mutating}
              className="rounded-lg bg-blue-600 px-5 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
            >
              {mutating ? 'Створення...' : 'Створити турнір'}
            </button>
          </div>
        </form>
      )}

      {/* Панель фільтрів (Redux state) */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-3.5">
        <div className="relative flex-1 min-w-[220px]">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => dispatch(setSearchQuery(e.target.value))}
            placeholder="Пошук за назвою або описом..."
            className="w-full rounded-lg border border-slate-200 py-2 pr-3 pl-9 text-sm"
          />
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(['all', 'knockout', 'league', 'hybrid'] as const).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => dispatch(setFormatFilter(f))}
              className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                formatFilter === f
                  ? 'bg-slate-900 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {f === 'all'
                ? 'Усі'
                : f === 'knockout'
                  ? 'Плей-оф'
                  : f === 'league'
                    ? 'Ліга'
                    : 'Гібрид'}
            </button>
          ))}
        </div>
      </div>

      {/* Сітка карток турнірів */}
      <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((t) => (
          <Link
            key={t.id}
            href={`/tournaments/${t.id}`}
            className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-xs transition hover:-translate-y-0.5 hover:border-blue-300 hover:shadow-md"
          >
            <div>
              <div className="flex items-start justify-between gap-2">
                <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition">
                  <Trophy className="h-5 w-5" />
                </span>
                <FormatBadge format={t.format} />
              </div>

              <h2 className="mt-4 text-lg font-bold text-slate-900 group-hover:text-blue-600">
                {t.name}
              </h2>
              <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                {t.description ?? 'Опис відсутній'}
              </p>
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 text-xs font-medium text-slate-500">
              <span className="inline-flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                {formatDate(t.start_date)}
              </span>
              <span className="inline-flex items-center gap-1">
                <Users className="h-3.5 w-3.5" />
                {t.approved_teams_count ?? 0}/{t.max_teams} команд
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
