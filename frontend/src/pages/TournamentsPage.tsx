import { Link } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { mockTournaments } from '../data/mockData'
import { formatDate } from '../lib/format'

export function TournamentsPage() {
  return (
    <div>
      <PageHeader
        title="Турніри"
        description="Усі змагання, доступні в системі."
        actions={
          <Button disabled title="Створення турнірів буде доступне після підключення API">
            Створити турнір
          </Button>
        }
      />

      <div className="grid gap-4 md:grid-cols-2">
        {mockTournaments.map((tournament) => (
          <Link key={tournament.id} to={`/tournaments/${tournament.id}`} className="block">
            <Card className="h-full transition hover:border-blue-300 hover:shadow-md">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-semibold text-slate-900">{tournament.name}</h2>
                <Badge tone="info">Турнір</Badge>
              </div>
              <p className="mt-2 text-sm text-slate-600">{tournament.description}</p>

              <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
                <div>
                  <dt className="text-slate-500">Початок</dt>
                  <dd className="font-medium text-slate-900">{formatDate(tournament.start_date)}</dd>
                </div>
                <div>
                  <dt className="text-slate-500">Завершення</dt>
                  <dd className="font-medium text-slate-900">{formatDate(tournament.end_date)}</dd>
                </div>
              </dl>

              <p className="mt-4 text-xs text-slate-500">Створив: {tournament.creator_email}</p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
