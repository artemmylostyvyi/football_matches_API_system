import type { Application, Match, SafeUser, Team, Tournament } from '../types/api'

export const mockUsers: SafeUser[] = [
  { id: 1, email: 'admin@example.com', role: 'admin' },
  { id: 2, email: 'coach@example.com', role: 'coach' },
  { id: 3, email: 'fan@example.com', role: 'fan' },
]

export const mockTeams: Team[] = [
  {
    id: 1,
    name: 'Динамо Київ',
    description: 'Київський клуб',
    coach_id: 2,
    coach_email: 'coach@example.com',
    created_at: '2026-01-10T10:00:00Z',
  },
  {
    id: 2,
    name: 'Шахтар Донецьк',
    description: 'Донецький клуб',
    coach_id: 2,
    coach_email: 'coach@example.com',
    created_at: '2026-01-11T10:00:00Z',
  },
  {
    id: 3,
    name: 'Зоря Луганськ',
    description: 'Луганський клуб',
    coach_id: 1,
    coach_email: 'admin@example.com',
    created_at: '2026-01-12T10:00:00Z',
  },
  {
    id: 4,
    name: 'Дніпро-1',
    description: 'Дніпровський клуб',
    coach_id: 2,
    coach_email: 'coach@example.com',
    created_at: '2026-01-13T10:00:00Z',
  },
]

export const mockTournaments: Tournament[] = [
  {
    id: 1,
    name: 'Кубок України 2026',
    description: 'Національний кубок',
    start_date: '2026-03-01',
    end_date: '2026-06-30',
    created_by: 1,
    creator_email: 'admin@example.com',
    created_at: '2026-01-01T09:00:00Z',
  },
  {
    id: 2,
    name: 'Літня ліга 2026',
    description: 'Літній турнір для клубів України',
    start_date: '2026-06-01',
    end_date: '2026-08-31',
    created_by: 2,
    creator_email: 'coach@example.com',
    created_at: '2026-01-02T09:00:00Z',
  },
]

export const mockApplications: Application[] = [
  {
    id: 1,
    tournament_id: 1,
    team_id: 1,
    status: 'approved',
    tournament_name: 'Кубок України 2026',
    team_name: 'Динамо Київ',
    coach_email: 'coach@example.com',
    created_at: '2026-02-01T12:00:00Z',
  },
  {
    id: 2,
    tournament_id: 1,
    team_id: 2,
    status: 'approved',
    tournament_name: 'Кубок України 2026',
    team_name: 'Шахтар Донецьк',
    coach_email: 'coach@example.com',
    created_at: '2026-02-02T12:00:00Z',
  },
  {
    id: 3,
    tournament_id: 1,
    team_id: 3,
    status: 'pending',
    tournament_name: 'Кубок України 2026',
    team_name: 'Зоря Луганськ',
    coach_email: 'admin@example.com',
    created_at: '2026-02-03T12:00:00Z',
  },
  {
    id: 4,
    tournament_id: 2,
    team_id: 4,
    status: 'pending',
    tournament_name: 'Літня ліга 2026',
    team_name: 'Дніпро-1',
    coach_email: 'coach@example.com',
    created_at: '2026-02-04T12:00:00Z',
  },
  {
    id: 5,
    tournament_id: 2,
    team_id: 1,
    status: 'rejected',
    tournament_name: 'Літня ліга 2026',
    team_name: 'Динамо Київ',
    coach_email: 'coach@example.com',
    created_at: '2026-02-05T12:00:00Z',
  },
]

export const mockMatches: Match[] = [
  {
    id: 1,
    tournament_id: 1,
    home_team_id: 1,
    away_team_id: 2,
    match_date: '2026-04-10T18:00:00Z',
    status: 'finished',
    home_score: 2,
    away_score: 1,
    tournament_name: 'Кубок України 2026',
    home_team_name: 'Динамо Київ',
    away_team_name: 'Шахтар Донецьк',
    created_at: '2026-03-01T09:00:00Z',
  },
  {
    id: 2,
    tournament_id: 1,
    home_team_id: 3,
    away_team_id: 1,
    match_date: '2026-05-15T16:00:00Z',
    status: 'scheduled',
    home_score: 0,
    away_score: 0,
    tournament_name: 'Кубок України 2026',
    home_team_name: 'Зоря Луганськ',
    away_team_name: 'Динамо Київ',
    created_at: '2026-03-02T09:00:00Z',
  },
  {
    id: 3,
    tournament_id: 2,
    home_team_id: 2,
    away_team_id: 4,
    match_date: '2026-06-20T17:00:00Z',
    status: 'in_progress',
    home_score: 1,
    away_score: 1,
    tournament_name: 'Літня ліга 2026',
    home_team_name: 'Шахтар Донецьк',
    away_team_name: 'Дніпро-1',
    created_at: '2026-05-01T09:00:00Z',
  },
  {
    id: 4,
    tournament_id: 2,
    home_team_id: 1,
    away_team_id: 4,
    match_date: '2026-07-01T18:30:00Z',
    status: 'scheduled',
    home_score: 0,
    away_score: 0,
    tournament_name: 'Літня ліга 2026',
    home_team_name: 'Динамо Київ',
    away_team_name: 'Дніпро-1',
    created_at: '2026-05-02T09:00:00Z',
  },
]

export function findTournamentById(id: number): Tournament | undefined {
  return mockTournaments.find((tournament) => tournament.id === id)
}

export function findTeamById(id: number): Team | undefined {
  return mockTeams.find((team) => team.id === id)
}

export function findMatchById(id: number): Match | undefined {
  return mockMatches.find((match) => match.id === id)
}

export function applicationsForTournament(tournamentId: number): Application[] {
  return mockApplications.filter((application) => application.tournament_id === tournamentId)
}

export function matchesForTournament(tournamentId: number): Match[] {
  return mockMatches.filter((match) => match.tournament_id === tournamentId)
}

export function matchesForTeam(teamId: number): Match[] {
  return mockMatches.filter(
    (match) => match.home_team_id === teamId || match.away_team_id === teamId,
  )
}
