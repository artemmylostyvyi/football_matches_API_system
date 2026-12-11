import { Link, NavLink } from 'react-router-dom'

const links = [
  { to: '/', label: 'Головна', end: true },
  { to: '/tournaments', label: 'Турніри' },
  { to: '/teams', label: 'Команди' },
  { to: '/applications', label: 'Заявки' },
  { to: '/matches', label: 'Матчі' },
]

function navLinkClass({ isActive }: { isActive: boolean }) {
  return `rounded-lg px-3 py-2 text-sm font-medium transition ${
    isActive ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
  }`
}

export function Navbar() {
  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-3 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <Link to="/" className="text-lg font-bold tracking-tight text-slate-900">
          Football Matches
        </Link>

        <nav className="flex flex-wrap items-center gap-1">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.end} className={navLinkClass}>
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className="rounded-lg px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900"
          >
            Увійти
          </Link>
          <Link
            to="/register"
            className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            Реєстрація
          </Link>
        </div>
      </div>
    </header>
  )
}
