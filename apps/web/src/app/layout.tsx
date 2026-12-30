import type { Metadata } from 'next';
import './globals.css';
import { StoreProvider } from '@/store/StoreProvider';
import { Navbar } from '@/components/layout/Navbar';
import { ToastContainer } from '@/components/ui/ToastContainer';

export const metadata: Metadata = {
  title: 'PitchPulse — Футбольні турніри, сітки плей-оф та статистика',
  description:
    'Фулстек платформа управління футбольними турнірами: NestJS 11 API, Next.js 15 App Router, Redux Toolkit, інтерактивні турнірні сітки та таблиці.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uk">
      <body className="min-h-screen bg-slate-100 text-slate-900 antialiased">
        <StoreProvider>
          <Navbar />
          <main className="mx-auto max-w-7xl px-4 py-8">{children}</main>
          <ToastContainer />
        </StoreProvider>
      </body>
    </html>
  );
}
