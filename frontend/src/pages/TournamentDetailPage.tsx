import { Link, useParams } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'
import {
  applicationsForTournament,
  findTournamentById,
  matchesForTournament,
} from '../data/mockData'
import { formatDate, formatDateTime } from '../lib/format'
import {
  applicationStatusLabel,
  applicationStatusTone,
  matchStatusLabel,
  matchStatusTone,
} from '../lib/status'

export function TournamentDetailPage() {
  const { id } = useParams()
  const tournament = findTournamentById(Number(id))

  if (!tournament) {
    return (
      <EmptyState
        title="Турнір не знайдено"
        description="Можливо, посилання застаріле."
        action={
          <Link className="text-sm font-medium text-blue-600 hover:underline" to="/tournaments">
            Повернутися до турнірів
          </Link>
        }
      />
    )
  }

  const applications = applicationsForTournament(tournament.id)
  const matches = matchesForTournament(tournament.id)

  return (
    <div>
      <Link to="/tournaments" className="text-sm font-medium text-blue-600 hover:underline">
        ← До турнірів
      </Link>

      <div className="mt-4">
        <PageHeader title={tournament.name} description={tournament.description ?? undefined} />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <p className="text-sm text-slate-500">Початок</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {formatDate(tournament.start_date)}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Завершення</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">
            {formatDate(tournament.end_date)}
          </p>
        </Card>
        <Card>
          <p className="text-sm text-slate-500">Створив</p>
          <p className="mt-1 text-lg font-semibold text-slate-900">{tournament.creator_email}</p>
        </Card>
      </div>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-slate-900">Заявки</h2>
        {applications.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">Заявок поки немає.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {applications.map((application) => (
              <Card
                key={application.id}
                className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-slate-900">{application.team_name}</p>
                  <p className="text-sm text-slate-500">{application.coach_email}</p>
                </div>
                <Badge tone={applicationStatusTone(application.status)}>
                  {applicationStatusLabel(application.status)}
                </Badge>
              </Card>
            ))}
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-slate-900">Матчі</h2>
        {matches.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">Матчів поки немає.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {matches.map((match) => (
              <Link key={match.id} to={`/matches/${match.id}`} className="block">
                <Card className="transition hover:border-blue-300 hover:shadow-md">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="font-medium text-slate-900">
                      {match.home_team_name} — {match.away_team_name}
                    </p>
                    <div className="flex items-center gap-3 text-sm">
                      <span className="font-semibold text-slate-900">
                        {match.home_score}:{match.away_score}
                      </span>
                      <Badge tone={matchStatusTone(match.status)}>
                        {matchStatusLabel(match.status)}
                      </Badge>
                    </div>
                  </div>
                  <p className="mt-2 text-sm text-slate-500">{formatDateTime(match.match_date)}</p>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
