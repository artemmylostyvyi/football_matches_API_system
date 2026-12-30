'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Trophy,
  Shield,
  Calendar,
  ClipboardList,
  LayoutDashboard,
  Star,
  LogIn,
  LogOut,
} from 'lucide-react';
import { useAppDispatch, useAppSelector } from '@/store/hooks';
import { logout } from '@/store/slices/authSlice';
import { addToast } from '@/store/slices/uiSlice';
import { RoleBadge } from '@/components/ui/StatusBadge';

const NAV_LINKS = [
  { href: '/', label: 'Огляд', icon: LayoutDashboard },
  { href: '/tournaments', label: 'Турніри', icon: Trophy },
  { href: '/teams', label: 'Команди', icon: Shield },
  { href: '/matches', label: 'Матчі', icon: Calendar },
  { href: '/applications', label: 'Заявки', icon: ClipboardList },
];

export function Navbar() {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const user = useAppSelector((s) => s.auth.user);
  const favoritesCount = useAppSelector((s) => s.teams.favoriteIds.length);
  const liveCount = useAppSelector(
    (s) => s.matches.items.filter((m) => m.status === 'in_progress').length,
  );

  const handleLogout = () => {
    dispatch(logout());
    dispatch(addToast({ tone: 'info', title: 'Ви вийшли з акаунту' }));
  };

  return (
    <header className="sticky top-0 z-40 border-b border-slate-800 bg-slate-950/95 text-white backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400 to-blue-600 font-black text-slate-950 shadow-sm">
              PP
            </span>
            <div className="leading-tight">
              <div className="text-sm font-extrabold tracking-tight text-white">PitchPulse</div>
              <div className="text-[11px] text-slate-400">Tournament Arena</div>
            </div>
          </Link>

          <nav className="flex flex-wrap items-center gap-1">
            {NAV_LINKS.map(({ href, label, icon: Icon }) => {
              const active =
                href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(`${href}/`);
              return (
                <Link
                  key={href}
                  href={href}
                  className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition ${
                    active
                      ? 'bg-white/15 text-white'
                      : 'text-slate-300 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{label}</span>
                  {href === '/matches' && liveCount > 0 && (
                    <span className="ml-0.5 inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-emerald-400" />
                      {liveCount}
                    </span>
                  )}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/teams"
            className="inline-flex items-center gap-1.5 rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs font-medium text-amber-300 transition hover:border-amber-400/50"
          >
            <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
            <span>{favoritesCount}</span>
          </Link>

          {user ? (
            <div className="flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900 px-3 py-1.5">
              <div className="hidden text-right sm:block">
                <div className="max-w-[160px] truncate text-xs font-semibold text-white">
                  {user.email}
                </div>
              </div>
              <RoleBadge role={user.role} />
              <button
                type="button"
                onClick={handleLogout}
                title="Вийти"
                className="rounded-lg p-1 text-slate-400 transition hover:bg-slate-800 hover:text-white"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-sm font-semibold text-white shadow-xs transition hover:bg-blue-500"
            >
              <LogIn className="h-4 w-4" />
              <span>Увійти</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}
