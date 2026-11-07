export type UserRole = 'admin' | 'coach' | 'fan'
export type ApplicationStatus = 'pending' | 'approved' | 'rejected'
export type MatchStatus = 'scheduled' | 'in_progress' | 'finished'

export type SafeUser = {
  id: number
  email: string
  role: UserRole
  created_at?: string
}

export type Tournament = {
  id: number
  name: string
  description: string | null
  start_date: string | null
  end_date: string | null
  created_by: number | null
  created_at: string
  creator_email?: string | null
}

export type Team = {
  id: number
  name: string
  description: string | null
  coach_id: number | null
  created_at: string
  coach_email?: string | null
}

export type Application = {
  id: number
  tournament_id: number
  team_id: number
  status: ApplicationStatus
  created_at: string
  tournament_name?: string
  team_name?: string
  coach_email?: string | null
}

export type Match = {
  id: number
  tournament_id: number
  home_team_id: number
  away_team_id: number
  match_date: string | null
  status: MatchStatus
  home_score: number
  away_score: number
  created_at: string
  tournament_name?: string
  home_team_name?: string
  away_team_name?: string
}
