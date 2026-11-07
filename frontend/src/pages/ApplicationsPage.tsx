import { useState } from 'react'
import { Badge } from '../components/ui/Badge'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { PageHeader } from '../components/ui/PageHeader'
import { mockApplications } from '../data/mockData'
import { formatDateTime } from '../lib/format'
import { applicationStatusLabel, applicationStatusTone } from '../lib/status'
import type { ApplicationStatus } from '../types/api'

export function ApplicationsPage() {
  const [applications, setApplications] = useState(mockApplications)

  function updateStatus(id: number, status: ApplicationStatus) {
    setApplications((current) =>
      current.map((application) =>
        application.id === id ? { ...application, status } : application,
      ),
    )
  }

  return (
    <div>
      <PageHeader
        title="Заявки"
        description="Заявки команд на участь у турнірах. Рішення зберігаються лише в пам'яті."
      />

      <div className="space-y-3">
        {applications.map((application) => (
          <Card
            key={application.id}
            className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between"
          >
            <div>
              <p className="font-medium text-slate-900">{application.team_name}</p>
              <p className="text-sm text-slate-500">
                {application.tournament_name} · {application.coach_email}
              </p>
              <p className="mt-1 text-xs text-slate-400">{formatDateTime(application.created_at)}</p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={applicationStatusTone(application.status)}>
                {applicationStatusLabel(application.status)}
              </Badge>
              <Button
                variant="secondary"
                disabled={application.status !== 'pending'}
                onClick={() => updateStatus(application.id, 'approved')}
              >
                Схвалити
              </Button>
              <Button
                variant="danger"
                disabled={application.status !== 'pending'}
                onClick={() => updateStatus(application.id, 'rejected')}
              >
                Відхилити
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}
