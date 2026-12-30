'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserPlus } from 'lucide-react';
import type { UserRole } from '@football/shared';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { registerUser } from '@/store/slices/authSlice';
import { addToast } from '@/store/slices/uiSlice';

export default function RegisterPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('coach');

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    try {
      const data = await dispatch(registerUser({ email, password, role })).unwrap();
      dispatch(
        addToast({
          tone: 'success',
          title: 'Реєстрація успішна!',
          description: `Вітаємо, ${data.user.email}`,
        }),
      );
      router.push('/');
    } catch {
      // Помилка у auth.error
    }
  }

  return (
    <div className="mx-auto max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-xs">
      <div className="flex items-center gap-2 text-blue-600">
        <UserPlus className="h-5 w-5" />
        <span className="text-xs font-bold uppercase tracking-wider">Новий акаунт</span>
      </div>
      <h1 className="mt-2 text-2xl font-black text-slate-900">Реєстрація</h1>

      {error && (
        <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Email</label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@club.ua"
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">
            Пароль (мін. 6 символів)
          </label>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Роль</label>
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as UserRole)}
            className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm"
          >
            <option value="coach">Тренер (створення команд і подача заявок)</option>
            <option value="fan">Уболівальник (перегляд і обрані клуби)</option>
            <option value="admin">Адміністратор (повний доступ для демо)</option>
          </select>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? 'Реєстрація...' : 'Створити акаунт'}
        </button>
      </form>

      <p className="mt-5 text-center text-xs text-slate-500">
        Вже маєте акаунт?{' '}
        <Link href="/login" className="font-semibold text-blue-600 hover:underline">
          Увійти
        </Link>
      </p>
    </div>
  );
}
