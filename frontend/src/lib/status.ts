import type { BadgeTone } from '../components/ui/Badge'
import type { ApplicationStatus, MatchStatus } from '../types/api'

const applicationLabels: Record<ApplicationStatus, string> = {
  pending: 'На розгляді',
  approved: 'Схвалено',
  rejected: 'Відхилено',
}

const applicationTones: Record<ApplicationStatus, BadgeTone> = {
  pending: 'warning',
  approved: 'success',
  rejected: 'danger',
}

const matchLabels: Record<MatchStatus, string> = {
  scheduled: 'Заплановано',
  in_progress: 'У грі',
  finished: 'Завершено',
}

const matchTones: Record<MatchStatus, BadgeTone> = {
  scheduled: 'info',
  in_progress: 'warning',
  finished: 'neutral',
}

export function applicationStatusLabel(status: ApplicationStatus): string {
  return applicationLabels[status]
}

export function applicationStatusTone(status: ApplicationStatus): BadgeTone {
  return applicationTones[status]
}

export function matchStatusLabel(status: MatchStatus): string {
  return matchLabels[status]
}

export function matchStatusTone(status: MatchStatus): BadgeTone {
  return matchTones[status]
}
