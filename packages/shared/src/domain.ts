export type UserRole = 'admin' | 'coach' | 'fan';
export type TournamentFormat = 'knockout' | 'league' | 'hybrid';
export type ApplicationStatus = 'pending' | 'approved' | 'rejected';
export type MatchStatus = 'scheduled' | 'in_progress' | 'finished';
export type MatchStage =
  | 'round_of_16'
  | 'quarterfinal'
  | 'semifinal'
  | 'final'
  | 'third_place'
  | 'group';
export type BracketSlotSide = 'home' | 'away';
export type FormResult = 'W' | 'D' | 'L';

export interface SafeUser {
  id: number;
  email: string;
  role: UserRole;
  created_at?: string;
}

export interface AuthResponse {
  user: SafeUser;
  token: string;
}

export interface Tournament {
  id: number;
  name: string;
  description: string | null;
  format: TournamentFormat;
  max_teams: number;
  start_date: string | null;
  end_date: string | null;
  created_by: number | null;
  created_at: string;
  creator_email?: string | null;
  approved_teams_count?: number;
  matches_count?: number;
}

export interface Team {
  id: number;
  name: string;
  short_name: string;
  city: string | null;
  primary_color: string;
  description: string | null;
  coach_id: number | null;
  created_at: string;
  coach_email?: string | null;
}

export interface TeamStats {
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  win_rate: number;
}

export interface TeamDetail extends Team {
  stats: TeamStats;
  recent_matches: Match[];
}

export interface Application {
  id: number;
  tournament_id: number;
  team_id: number;
  status: ApplicationStatus;
  created_at: string;
  tournament_name?: string;
  team_name?: string;
  team_short_name?: string;
  team_primary_color?: string;
  coach_email?: string | null;
}

export interface Match {
  id: number;
  tournament_id: number;
  home_team_id: number | null;
  away_team_id: number | null;
  match_date: string | null;
  status: MatchStatus;
  home_score: number;
  away_score: number;
  stage: MatchStage | null;
  round: number | null;
  bracket_slot: number | null;
  next_match_id: number | null;
  next_match_slot: BracketSlotSide | null;
  winner_team_id: number | null;
  created_at: string;
  tournament_name?: string;
  home_team_name?: string | null;
  home_team_short_name?: string | null;
  home_team_color?: string | null;
  away_team_name?: string | null;
  away_team_short_name?: string | null;
  away_team_color?: string | null;
}

export interface BracketRound {
  round: number;
  stage: MatchStage;
  label: string;
  matches: Match[];
}

export interface TournamentBracket {
  tournament_id: number;
  tournament_name: string;
  format: TournamentFormat;
  total_rounds: number;
  rounds: BracketRound[];
  champion: Team | null;
  completed_matches: number;
  total_matches: number;
}

export interface StandingsRow {
  position: number;
  team_id: number;
  team_name: string;
  short_name: string;
  primary_color: string;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goals_for: number;
  goals_against: number;
  goal_difference: number;
  points: number;
  form: FormResult[];
}

export interface ApiSuccessResponse<T> {
  status: 'success';
  data: T;
  results?: number;
  source?: 'postgres' | 'memory';
  message?: string;
}

export interface ApiErrorResponse {
  status: 'error';
  statusCode: number;
  message: string | string[];
  timestamp: string;
  path: string;
}
