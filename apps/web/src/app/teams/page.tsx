'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Star, Plus, MapPin, ArrowRight } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import {
  createTeam,
  setOnlyFavorites,
  toggleFavoriteTeam,
} from '@/store/slices/teamsSlice';
import { addToast } from '@/store/slices/uiSlice';
import { TeamBadge } from '@/components/ui/TeamBadge';

export default function TeamsPage() {
  const dispatch = useAppDispatch();
  const { items, favoriteIds, onlyFavorites, mutating } = useAppSelector((s) => s.teams);
  const user = useAppSelector((s) => s.auth.user);

  const canCreate = user?.role === 'admin' || user?.role === 'coach';

  const [showForm, setShowForm] = useState(false);
  const [name, setName] = useState('');
  const [shortName, setShortName] = useState('');
  const [city, setCity] = useState('');
  const [color, setColor] = useState('#2563EB');
  const [description, setDescription] = useState('');

  const visibleTeams = onlyFavorites
    ? items.filter((t) => favoriteIds.includes(t.id))
    : items;

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      await dispatch(
        createTeam({
          name: name.trim(),
          short_name: shortName.trim() || undefined,
          city: city.trim() || undefined,
          primary_color: color,
          description: description.trim() || undefined,
        }),
      ).unwrap();
      dispatch(addToast({ tone: 'success', title: 'Команду створено!', description: name.trim() }));
      setName('');
      setShortName('');
      setCity('');
      setDescription('');
      setShowForm(false);
    } catch (err) {
      dispatch(
        addToast({
          tone: 'error',
          title: 'Не вдалося створити команду',
          description: err instanceof Error ? err.message : undefined,
        }),
      );
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-slate-900">Футбольні клуби</h1>
          <p className="text-sm text-slate-600">
            Додавайте клуби в обрані (зберігається в Redux + localStorage) та переглядайте статистику.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => dispatch(setOnlyFavorites(!onlyFavorites))}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              onlyFavorites
                ? 'border-amber-300 bg-amber-50 text-amber-800'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
            }`}
          >
            <Star className={`h-4 w-4 ${onlyFavorites ? 'fill-amber-400 text-amber-500' : ''}`} />
            Тільки обрані ({favoriteIds.length})
          </button>

          {canCreate && (
            <button
              type="button"
              onClick={() => setShowForm((v) => !v)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
            >
              <Plus className="h-4 w-4" />
              Додати клуб
            </button>
          )}
        </div>
      </div>

      {showForm && canCreate && (
        <form
          onSubmit={handleCreate}
          className="rounded-2xl border border-blue-200 bg-white p-6 shadow-sm"
        >
          <h2 className="text-base font-bold text-slate-900">Реєстрація нового клубу</h2>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Назва клубу (напр. Ворскла)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <input
              type="text"
              maxLength={5}
              value={shortName}
              onChange={(e) => setShortName(e.target.value.toUpperCase())}
              placeholder="Код (напр. VOR)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm uppercase"
            />
            <input
              type="text"
              value={city}
              onChange={(e) => setCity(e.target.value)}
              placeholder="Місто (напр. Полтава)"
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
            />
            <div className="flex items-center gap-2">
              <label className="text-xs font-semibold text-slate-600">Колір:</label>
              <input
                type="color"
                value={color}
                onChange={(e) => setColor(e.target.value)}
                className="h-9 w-14 cursor-pointer rounded border border-slate-300"
              />
            </div>
          </div>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Короткий опис стилю гри команди..."
            className="mt-3 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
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
              {mutating ? 'Збереження...' : 'Створити'}
            </button>
          </div>
        </form>
      )}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {visibleTeams.map((team) => {
          const isFav = favoriteIds.includes(team.id);
          return (
            <div
              key={team.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-blue-300"
            >
              <div>
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <TeamBadge
                      shortName={team.short_name}
                      color={team.primary_color}
                      size="lg"
                    />
                    <div>
                      <h2 className="font-bold text-slate-900">{team.name}</h2>
                      {team.city && (
                        <p className="mt-0.5 inline-flex items-center gap-1 text-xs text-slate-500">
                          <MapPin className="h-3 w-3" /> {team.city}
                        </p>
                      )}
                    </div>
                  </div>
                  <button
                    type="button"
                    aria-label={isFav ? 'Прибрати з обраних' : 'Додати в обрані'}
                    onClick={() => dispatch(toggleFavoriteTeam(team.id))}
                    className={`rounded-lg p-2 transition ${
                      isFav
                        ? 'bg-amber-50 text-amber-500'
                        : 'bg-slate-50 text-slate-400 hover:bg-slate-100 hover:text-slate-700'
                    }`}
                  >
                    <Star className={`h-4 w-4 ${isFav ? 'fill-amber-400' : ''}`} />
                  </button>
                </div>

                <p className="mt-3 text-sm text-slate-600">
                  {team.description ?? 'Опис команди відсутній.'}
                </p>
              </div>

              <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-3">
                <span className="text-xs text-slate-400">
                  Тренер: {team.coach_email ?? 'не призначено'}
                </span>
                <Link
                  href={`/teams/${team.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:underline"
                >
                  Профіль <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
