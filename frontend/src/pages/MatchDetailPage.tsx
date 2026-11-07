import { Link, useParams } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { EmptyState } from '../components/ui/EmptyState'
import { PageHeader } from '../components/ui/PageHeader'
import { findMatchById } from '../data/mockData'
import { formatDateTime } from '../lib/format'
import { matchStatusLabel, matchStatusTone } from '../lib/status'

export function MatchDetailPage() {
  const { id } = useParams()
  const match = findMatchById(Number(id))

  if (!match) {
    return (
      <EmptyState
        title="Матч не знайдено"
        description="Можливо, посилання застаріле."
        action={
          <Link className="text-sm font-medium text-blue-600 hover:underline" to="/matches">
            Повернутися до матчів
          </Link>
        }
      />
    )
  }

  return (
    <div>
      <Link to="/matches" className="text-sm font-medium text-blue-600 hover:underline">
        ← До матчів
      </Link>

      <div className="mt-4">
        <PageHeader
          title={`${match.home_team_name} — ${match.away_team_name}`}
          description={match.tournament_name}
        />
      </div>

      <Card className="text-center">
        <Badge tone={matchStatusTone(match.status)}>{matchStatusLabel(match.status)}</Badge>

        <div className="mt-6 grid grid-cols-3 items-center gap-4">
          <div>
            <p className="text-lg font-semibold text-slate-900">{match.home_team_name}</p>
            <p className="text-sm text-slate-500">Господарі</p>
          </div>
          <div>
            <p className="text-5xl font-bold text-slate-900">
              {match.home_score}:{match.away_score}
            </p>
          </div>
          <div>
            <p className="text-lg font-semibold text-slate-900">{match.away_team_name}</p>
            <p className="text-sm text-slate-500">Гості</p>
          </div>
        </div>

        <p className="mt-6 text-sm text-slate-500">{formatDateTime(match.match_date)}</p>
      </Card>

      <div className="mt-6">
        <Link
          to={`/tournaments/${match.tournament_id}`}
          className="text-sm font-medium text-blue-600 hover:underline"
        >
          Турнір: {match.tournament_name}
        </Link>
      </div>
    </div>
  )
}
