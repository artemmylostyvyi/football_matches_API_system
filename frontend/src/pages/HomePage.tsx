import { Link } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { StatCard } from '../components/ui/StatCard'
import { mockApplications, mockMatches, mockTeams, mockTournaments } from '../data/mockData'
import { formatDateTime } from '../lib/format'
import { matchStatusLabel, matchStatusTone } from '../lib/status'

const quickLinks = [
  { to: '/tournaments', title: 'Турніри', description: 'Переглянути список турнірів' },
  { to: '/teams', title: 'Команди', description: 'Список зареєстрованих команд' },
  { to: '/applications', title: 'Заявки', description: 'Обробити заявки команд' },
  { to: '/matches', title: 'Матчі', description: 'Розклад і результати матчів' },
]

export function HomePage() {
  const pendingCount = mockApplications.filter((application) => application.status === 'pending').length
  const upcomingMatches = mockMatches.filter((match) => match.status !== 'finished').slice(0, 3)

  return (
    <div>
      <PageHeader
        title="Огляд турнірів"
        description="Короткий зріз по турнірах, командах, матчах і заявках."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Турніри" value={mockTournaments.length} hint="Активні змагання" />
        <StatCard label="Команди" value={mockTeams.length} hint="Зареєстровані команди" />
        <StatCard label="Матчі" value={mockMatches.length} hint="Усі матчі" />
        <StatCard label="Заявки на розгляді" value={pendingCount} hint="Потребують рішення" />
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <section>
          <h2 className="text-lg font-semibold text-slate-900">Найближчі матчі</h2>
          <div className="mt-4 space-y-3">
            {upcomingMatches.map((match) => (
              <Link key={match.id} to={`/matches/${match.id}`} className="block">
                <Card className="transition hover:border-blue-300 hover:shadow-md">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-xs font-medium text-slate-500">{match.tournament_name}</p>
                      <p className="mt-1 font-medium text-slate-900">
                        {match.home_team_name} — {match.away_team_name}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">{formatDateTime(match.match_date)}</p>
                    </div>
                    <Badge tone={matchStatusTone(match.status)}>{matchStatusLabel(match.status)}</Badge>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-lg font-semibold text-slate-900">Швидкий перехід</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {quickLinks.map((link) => (
              <Link key={link.to} to={link.to} className="block">
                <Card className="h-full transition hover:border-blue-300 hover:shadow-md">
                  <p className="font-medium text-slate-900">{link.title}</p>
                  <p className="mt-1 text-sm text-slate-600">{link.description}</p>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  )
}
