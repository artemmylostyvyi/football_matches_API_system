import {
  STAGE_LABELS_UK,
  type BracketRound,
  type BracketSlotSide,
  type Match,
  type MatchStage,
  type Team,
  type Tournament,
  type TournamentBracket,
} from '@football/shared';

export interface BlueprintMatch {
  tempId: number;
  tournament_id: number;
  home_team_id: number | null;
  away_team_id: number | null;
  match_date: string;
  status: 'scheduled' | 'finished';
  home_score: number;
  away_score: number;
  stage: MatchStage;
  round: number;
  bracket_slot: number;
  next_temp_match_id: number | null;
  next_match_slot: BracketSlotSide | null;
  winner_team_id: number | null;
}

/**
 * Повертає найменший степінь двійки >= n (мінімум 2).
 */
export function nextPowerOfTwo(n: number): number {
  let size = 2;
  while (size < n) {
    size *= 2;
  }
  return size;
}

/**
 * Визначає назву стадії турніру за номером раунду та загальною кількістю раундів.
 */
export function stageForRound(round: number, totalRounds: number): MatchStage {
  const remaining = totalRounds - round;
  if (remaining === 0) return 'final';
  if (remaining === 1) return 'semifinal';
  if (remaining === 2) return 'quarterfinal';
  return 'round_of_16';
}

/**
 * Класичний посів (standard bracket seeding), щоб сіяні #1 та #2
 * могли зустрітися лише у фіналі.
 * Наприклад, для 8 команд: [0 vs 7], [3 vs 4], [1 vs 6], [2 vs 5].
 */
export function buildStandardSeedPairs(bracketSize: number): Array<[number, number]> {
  let order = [0, 1];
  while (order.length < bracketSize) {
    const nextSize = order.length * 2;
    const expanded: number[] = [];
    for (const seed of order) {
      expanded.push(seed, nextSize - 1 - seed);
    }
    order = expanded;
  }

  const pairs: Array<[number, number]> = [];
  for (let i = 0; i < order.length; i += 2) {
    pairs.push([order[i], order[i + 1]]);
  }
  return pairs;
}

/**
 * Генерує повний граф матчів плей-оф із зв'язками next_match_id та автоматичним
 * просуванням команд, які отримали BYE (коли кількість учасників не є степенем двійки).
 */
export function generateBracketBlueprint(
  tournamentId: number,
  teamIds: number[],
  baseDateIso = new Date().toISOString(),
): BlueprintMatch[] {
  if (teamIds.length < 2) {
    throw new Error('Для генерації сітки потрібно щонайменше 2 команди.');
  }
  if (teamIds.length > 16) {
    throw new Error('Максимальна кількість команд для сітки — 16.');
  }

  const bracketSize = nextPowerOfTwo(teamIds.length);
  const totalRounds = Math.log2(bracketSize);
  const pairs = buildStandardSeedPairs(bracketSize);

  const roundsMatches: BlueprintMatch[][] = [];
  let tempIdCounter = 1;
  const baseDate = new Date(baseDateIso);

  // Створюємо порожні слоти для всіх раундів (від 1-го до фіналу)
  for (let round = 1; round <= totalRounds; round++) {
    const matchesInRound = bracketSize / Math.pow(2, round);
    const stage = stageForRound(round, totalRounds);
    const roundList: BlueprintMatch[] = [];

    for (let slot = 1; slot <= matchesInRound; slot++) {
      const matchDate = new Date(baseDate.getTime() + ((round - 1) * 7 + slot) * 86400000);
      roundList.push({
        tempId: tempIdCounter++,
        tournament_id: tournamentId,
        home_team_id: null,
        away_team_id: null,
        match_date: matchDate.toISOString(),
        status: 'scheduled',
        home_score: 0,
        away_score: 0,
        stage,
        round,
        bracket_slot: slot,
        next_temp_match_id: null,
        next_match_slot: null,
        winner_team_id: null,
      });
    }
    roundsMatches.push(roundList);
  }

  // З'єднуємо кожну пару матчів раунду R із відповідним матчем раунду R+1
  for (let r = 0; r < totalRounds - 1; r++) {
    const currentRound = roundsMatches[r];
    const nextRound = roundsMatches[r + 1];

    currentRound.forEach((match, idx) => {
      const nextMatch = nextRound[Math.floor(idx / 2)];
      match.next_temp_match_id = nextMatch.tempId;
      match.next_match_slot = idx % 2 === 0 ? 'home' : 'away';
    });
  }

  // Заповнюємо 1-й раунд посіяними командами та обробляємо BYE
  const firstRound = roundsMatches[0];
  pairs.forEach(([homeSeed, awaySeed], idx) => {
    const match = firstRound[idx];
    const homeId = teamIds[homeSeed] ?? null;
    const awayId = teamIds[awaySeed] ?? null;

    match.home_team_id = homeId;
    match.away_team_id = awayId;

    // Якщо в парі лише одна команда (BYE), вона автоматично проходить далі
    if (homeId !== null && awayId === null) {
      match.status = 'finished';
      match.winner_team_id = homeId;
      promoteInBlueprint(roundsMatches, match, homeId);
    } else if (homeId === null && awayId !== null) {
      match.status = 'finished';
      match.winner_team_id = awayId;
      promoteInBlueprint(roundsMatches, match, awayId);
    }
  });

  return roundsMatches.flat();
}

function promoteInBlueprint(
  roundsMatches: BlueprintMatch[][],
  source: BlueprintMatch,
  winnerId: number,
): void {
  if (!source.next_temp_match_id || !source.next_match_slot) return;
  const all = roundsMatches.flat();
  const next = all.find((m) => m.tempId === source.next_temp_match_id);
  if (!next) return;

  if (source.next_match_slot === 'home') {
    next.home_team_id = winnerId;
  } else {
    next.away_team_id = winnerId;
  }
}

/**
 * Визначає переможця завершеного матчу плей-оф (за рахунком або пенальті).
 */
export function resolveKnockoutWinner(
  homeTeamId: number | null,
  awayTeamId: number | null,
  homeScore: number,
  awayScore: number,
  explicitWinnerId?: number | null,
): number {
  if (homeTeamId === null || awayTeamId === null) {
    throw new Error('Обидві команди мають бути визначені для завершення матчу плей-оф.');
  }

  if (homeScore > awayScore) return homeTeamId;
  if (awayScore > homeScore) return awayTeamId;

  if (explicitWinnerId === homeTeamId || explicitWinnerId === awayTeamId) {
    return explicitWinnerId;
  }

  throw new Error(
    'У матчі плей-оф не може бути нічиєї без визначеного переможця (вкажіть winner_team_id для серії пенальті).',
  );
}

/**
 * Формує структуроване дерево сітки для фронтенду.
 */
export function buildTournamentBracketView(
  tournament: Tournament,
  matches: Match[],
  teams: Team[],
): TournamentBracket {
  const knockoutMatches = matches
    .filter((m) => m.round !== null && m.stage !== 'group')
    .sort((a, b) => {
      const roundDiff = (a.round ?? 0) - (b.round ?? 0);
      if (roundDiff !== 0) return roundDiff;
      return (a.bracket_slot ?? 0) - (b.bracket_slot ?? 0);
    });

  const roundMap = new Map<number, Match[]>();
  for (const m of knockoutMatches) {
    const r = m.round ?? 1;
    const list = roundMap.get(r) ?? [];
    list.push(m);
    roundMap.set(r, list);
  }

  const sortedRounds = Array.from(roundMap.keys()).sort((a, b) => a - b);
  const totalRounds = sortedRounds.length;

  const rounds: BracketRound[] = sortedRounds.map((roundNum) => {
    const roundMatches = roundMap.get(roundNum) ?? [];
    const stage: MatchStage =
      roundMatches[0]?.stage ?? stageForRound(roundNum, Math.max(totalRounds, 1));
    return {
      round: roundNum,
      stage,
      label: STAGE_LABELS_UK[stage],
      matches: roundMatches,
    };
  });

  const finalMatch = knockoutMatches.find((m) => m.stage === 'final');
  const champion =
    finalMatch?.status === 'finished' && finalMatch.winner_team_id
      ? (teams.find((t) => t.id === finalMatch.winner_team_id) ?? null)
      : null;

  const completedMatches = knockoutMatches.filter((m) => m.status === 'finished').length;

  return {
    tournament_id: tournament.id,
    tournament_name: tournament.name,
    format: tournament.format,
    total_rounds: totalRounds,
    rounds,
    champion,
    completed_matches: completedMatches,
    total_matches: knockoutMatches.length,
  };
}
