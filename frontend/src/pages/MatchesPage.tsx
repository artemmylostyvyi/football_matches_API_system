import { Link } from 'react-router-dom'
import { Badge } from '../components/ui/Badge'
import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { mockMatches } from '../data/mockData'
import { formatDateTime } from '../lib/format'
import { matchStatusLabel, matchStatusTone } from '../lib/status'

export function MatchesPage() {
  return (
    <div>
      <PageHeader title="Матчі" description="Розклад і результати матчів у турнірах." />

      <div className="space-y-3">
        {mockMatches.map((match) => (
          <Link key={match.id} to={`/matches/${match.id}`} className="block">
            <Card className="transition hover:border-blue-300 hover:shadow-md">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-slate-500">{match.tournament_name}</p>
                  <p className="mt-1 font-medium text-slate-900">
                    {match.home_team_name} — {match.away_team_name}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">{formatDateTime(match.match_date)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xl font-bold text-slate-900">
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
    </div>
  )
}
