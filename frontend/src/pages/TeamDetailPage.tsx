import { Link, useParams } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'
import { findTeamById, matchesForTeam, mockApplications } from '../data/mockData'
import { formatDateTime } from '../lib/format'
import {
  applicationStatusLabel,
  applicationStatusTone,
  matchStatusLabel,
  matchStatusTone,
} from '../lib/status'

export function TeamDetailPage() {
  const { id } = useParams()
  const team = findTeamById(Number(id))

  if (!team) {
    return (
      <EmptyState
        title="Команду не знайдено"
        description="Можливо, посилання застаріле."
        action={
          <Link className="text-sm font-medium text-blue-600 hover:underline" to="/teams">
            Повернутися до команд
          </Link>
        }
      />
    )
  }

  const matches = matchesForTeam(team.id)
  const applications = mockApplications.filter((application) => application.team_id === team.id)

  return (
    <div>
      <Link to="/teams" className="text-sm font-medium text-blue-600 hover:underline">
        ← До команд
      </Link>

      <div className="mt-4">
        <PageHeader title={team.name} description={team.description ?? undefined} />
      </div>

      <Card>
        <p className="text-sm text-slate-500">Тренер</p>
        <p className="mt-1 text-lg font-semibold text-slate-900">{team.coach_email}</p>
      </Card>

      <section className="mt-8">
        <h2 className="text-lg font-semibold text-slate-900">Заявки команди</h2>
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
                  <p className="font-medium text-slate-900">{application.tournament_name}</p>
                  <p className="text-xs text-slate-500">{formatDateTime(application.created_at)}</p>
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
        <h2 className="text-lg font-semibold text-slate-900">Матчі команди</h2>
        {matches.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">Матчів поки немає.</p>
        ) : (
          <div className="mt-4 space-y-3">
            {matches.map((match) => (
              <Link key={match.id} to={`/matches/${match.id}`} className="block">
                <Card className="transition hover:border-blue-300 hover:shadow-md">
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <div>
                      <p className="font-medium text-slate-900">
                        {match.home_team_name} — {match.away_team_name}
                      </p>
                      <p className="mt-1 text-sm text-slate-500">
                        {match.tournament_name} · {formatDateTime(match.match_date)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 text-sm">
                      <span className="font-semibold text-slate-900">
                        {match.home_score}:{match.away_score}
                      </span>
                      <Badge tone={matchStatusTone(match.status)}>
                        {matchStatusLabel(match.status)}
                      </Badge>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
