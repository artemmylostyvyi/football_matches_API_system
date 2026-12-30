import { calculateStandings } from './standings.engine';
import type { Match, Team } from '@football/shared';

const makeTeam = (id: number, name: string, short_name: string): Team => ({
  id,
  name,
  short_name,
  city: null,
  primary_color: '#2563EB',
  description: null,
  coach_id: null,
  created_at: '2026-01-01T00:00:00.000Z',
});

const makeMatch = (
  id: number,
  home_team_id: number,
  away_team_id: number,
  home_score: number,
  away_score: number,
  status: Match['status'] = 'finished',
  match_date = `2026-03-0${id}T15:00:00.000Z`,
): Match => ({
  id,
  tournament_id: 2,
  home_team_id,
  away_team_id,
  match_date,
  status,
  home_score,
  away_score,
  stage: 'group',
  round: null,
  bracket_slot: null,
  next_match_id: null,
  next_match_slot: null,
  winner_team_id:
    status === 'finished'
      ? home_score > away_score
        ? home_team_id
        : away_score > home_score
          ? away_team_id
          : null
      : null,
  created_at: '2026-01-01T00:00:00.000Z',
});

describe('Standings Engine', () => {
  it('computes points (3/1/0), goal difference tiebreaker, and recent form', () => {
    const teams = [
      makeTeam(1, 'Динамо Київ', 'DYN'),
      makeTeam(2, 'Шахтар Донецьк', 'SHK'),
      makeTeam(3, 'Полісся', 'POL'),
    ];

    const matches = [
      makeMatch(1, 1, 2, 2, 1, 'finished'), // DYN +3 (GD +1), SHK 0 (GD -1)
      makeMatch(2, 2, 3, 4, 0, 'finished'), // SHK +3 (GD +3), POL 0 (GD -4)
      makeMatch(3, 1, 3, 1, 1, 'finished'), // DYN +1 (4 pts), POL +1 (1 pt)
      makeMatch(4, 2, 1, 9, 0, 'scheduled'), // має бути проігноровано!
    ];

    const standings = calculateStandings(teams, matches);

    expect(standings.map((r) => r.short_name)).toEqual(['DYN', 'SHK', 'POL']);
    expect(standings[0]).toMatchObject({
      position: 1,
      played: 2,
      won: 1,
      drawn: 1,
      lost: 0,
      points: 4,
      goal_difference: 1,
      form: ['W', 'D'],
    });
    expect(standings[1]).toMatchObject({
      position: 2,
      played: 2,
      points: 3,
      goal_difference: 3,
      form: ['L', 'W'],
    });
  });

  it('uses goal difference and goals scored to break ties on equal points', () => {
    const teams = [makeTeam(1, 'Alpha', 'ALP'), makeTeam(2, 'Beta', 'BET'), makeTeam(3, 'Gamma', 'GAM')];
    const matches = [
      makeMatch(1, 1, 3, 1, 0, 'finished'), // ALP: 3 pts, GD +1
      makeMatch(2, 2, 3, 3, 0, 'finished'), // BET: 3 pts, GD +3
    ];

    const standings = calculateStandings(teams, matches);
    expect(standings[0].short_name).toBe('BET');
    expect(standings[1].short_name).toBe('ALP');
  });
});
