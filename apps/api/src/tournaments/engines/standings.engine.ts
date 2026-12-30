import type { FormResult, Match, StandingsRow, Team } from '@football/shared';

/**
 * Обчислює турнірну таблицю (очки 3/1/0, різниця м'ячів, форма останніх 5 ігор).
 * Враховує лише завершені матчі (status === 'finished'), де визначені обидві команди.
 */
export function calculateStandings(teams: Team[], matches: Match[]): StandingsRow[] {
  const table = new Map<number, StandingsRow>();

  for (const team of teams) {
    table.set(team.id, {
      position: 0,
      team_id: team.id,
      team_name: team.name,
      short_name: team.short_name,
      primary_color: team.primary_color,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goals_for: 0,
      goals_against: 0,
      goal_difference: 0,
      points: 0,
      form: [],
    });
  }

  // Сортуємо матчі хронологічно, щоб форма відображала останні ігри у правильному порядку
  const finishedMatches = matches
    .filter((m) => m.status === 'finished' && m.home_team_id !== null && m.away_team_id !== null)
    .sort((a, b) => {
      const timeA = a.match_date ? new Date(a.match_date).getTime() : a.id;
      const timeB = b.match_date ? new Date(b.match_date).getTime() : b.id;
      return timeA - timeB;
    });

  for (const match of finishedMatches) {
    const home = table.get(match.home_team_id!);
    const away = table.get(match.away_team_id!);
    if (!home || !away) continue;

    home.played += 1;
    away.played += 1;
    home.goals_for += match.home_score;
    home.goals_against += match.away_score;
    away.goals_for += match.away_score;
    away.goals_against += match.home_score;

    let homeResult: FormResult;
    let awayResult: FormResult;

    if (match.home_score > match.away_score) {
      home.won += 1;
      home.points += 3;
      away.lost += 1;
      homeResult = 'W';
      awayResult = 'L';
    } else if (match.home_score < match.away_score) {
      away.won += 1;
      away.points += 3;
      home.lost += 1;
      homeResult = 'L';
      awayResult = 'W';
    } else {
      home.drawn += 1;
      away.drawn += 1;
      home.points += 1;
      away.points += 1;
      homeResult = 'D';
      awayResult = 'D';
    }

    home.form = [...home.form, homeResult].slice(-5);
    away.form = [...away.form, awayResult].slice(-5);
  }

  const rows = Array.from(table.values()).map((row) => ({
    ...row,
    goal_difference: row.goals_for - row.goals_against,
  }));

  rows.sort((a, b) => {
    if (b.points !== a.points) return b.points - a.points;
    if (b.goal_difference !== a.goal_difference) return b.goal_difference - a.goal_difference;
    if (b.goals_for !== a.goals_for) return b.goals_for - a.goals_for;
    return a.team_name.localeCompare(b.team_name, 'uk');
  });

  return rows.map((row, idx) => ({
    ...row,
    position: idx + 1,
  }));
}
