import { Link } from 'react-router-dom'
import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { mockTeams } from '../data/mockData'

export function TeamsPage() {
  return (
    <div>
      <PageHeader
        title="Команди"
        description="Зареєстровані команди та їхні тренери."
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {mockTeams.map((team) => (
          <Link key={team.id} to={`/teams/${team.id}`} className="block">
            <Card className="h-full transition hover:border-blue-300 hover:shadow-md">
              <h2 className="text-lg font-semibold text-slate-900">{team.name}</h2>
              <p className="mt-2 text-sm text-slate-600">{team.description}</p>
              <p className="mt-4 text-sm text-slate-500">
                Тренер: <span className="font-medium text-slate-700">{team.coach_email}</span>
              </p>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  )
}
