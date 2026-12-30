'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, KeyRound, UserCheck } from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { loginUser } from '@/store/slices/authSlice';
import { addToast } from '@/store/slices/uiSlice';

const DEMO_ACCOUNTS = [
  {
    label: 'Адміністратор',
    email: 'admin@example.com',
    pass: 'admin123',
    desc: 'Генерація сіток, редагування рахунку, модерація заявок',
    badge: 'bg-rose-100 text-rose-800',
  },
  {
    label: 'Тренер',
    email: 'coach@example.com',
    pass: 'coach123',
    desc: 'Створення команд, турнірів та подача заявок',
    badge: 'bg-blue-100 text-blue-800',
  },
  {
    label: 'Уболівальник',
    email: 'fan@example.com',
    pass: 'fan123',
    desc: 'Перегляд сіток, таблиць та обраних команд',
    badge: 'bg-emerald-100 text-emerald-800',
  },
];

export default function LoginPage() {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { loading, error } = useAppSelector((s) => s.auth);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  async function doLogin(loginEmail: string, loginPass: string) {
    try {
      const data = await dispatch(loginUser({ email: loginEmail, password: loginPass })).unwrap();
      dispatch(
        addToast({
          tone: 'success',
          title: 'Вхід виконано!',
          description: `Ви увійшли як ${data.user.email} (${data.user.role})`,
        }),
      );
      router.push('/');
    } catch {
      // Помилка відображається через auth.error
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    await doLogin(email, password);
  }

  return (
    <div className="mx-auto grid max-w-4xl grid-cols-1 gap-6 lg:grid-cols-12">
      <div className="rounded-3xl border border-slate-200 bg-white p-7 shadow-xs lg:col-span-6">
        <div className="flex items-center gap-2 text-blue-600">
          <KeyRound className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">JWT Авторизація</span>
        </div>
        <h1 className="mt-2 text-2xl font-black text-slate-900">Вхід у PitchPulse</h1>
        <p className="mt-1 text-sm text-slate-600">
          Введіть облікові дані або скористайтеся швидким демо-входом праворуч.
        </p>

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
              placeholder="admin@example.com"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Пароль</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Вхід...' : 'Увійти'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-slate-500">
          Немає акаунту?{' '}
          <Link href="/register" className="font-semibold text-blue-600 hover:underline">
            Зареєструватися
          </Link>
        </p>
      </div>

      {/* Швидкий демо-вхід для перевірки RBAC */}
      <div className="rounded-3xl border border-slate-800 bg-slate-950 p-7 text-white shadow-xl lg:col-span-6">
        <div className="flex items-center gap-2 text-emerald-400">
          <ShieldCheck className="h-5 w-5" />
          <span className="text-xs font-bold uppercase tracking-wider">Швидкий тест ролей (RBAC)</span>
        </div>
        <h2 className="mt-2 text-xl font-bold">Демо-акаунти одним кліком</h2>
        <p className="mt-1 text-xs text-slate-400">
          Кожна роль отримує справжній JWT-токен від NestJS API та відкриває відповідні права в UI.
        </p>

        <div className="mt-5 space-y-3">
          {DEMO_ACCOUNTS.map((acc) => (
            <button
              key={acc.email}
              type="button"
              disabled={loading}
              onClick={() => doLogin(acc.email, acc.pass)}
              className="flex w-full items-start justify-between gap-3 rounded-2xl border border-slate-800 bg-slate-900 p-4 text-left transition hover:border-blue-500 hover:bg-slate-800/80"
            >
              <div>
                <div className="flex items-center gap-2">
                  <span className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${acc.badge}`}>
                    {acc.label}
                  </span>
                  <span className="text-xs font-mono text-slate-300">{acc.email}</span>
                </div>
                <p className="mt-1.5 text-xs text-slate-400">{acc.desc}</p>
              </div>
              <UserCheck className="mt-1 h-5 w-5 shrink-0 text-emerald-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
