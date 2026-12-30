import {
  buildStandardSeedPairs,
  buildTournamentBracketView,
  generateBracketBlueprint,
  nextPowerOfTwo,
  resolveKnockoutWinner,
  stageForRound,
} from './bracket.engine';
import type { Match, Team, Tournament } from '@football/shared';

describe('Bracket Engine', () => {
  describe('nextPowerOfTwo & stageForRound', () => {
    it('returns smallest power of two >= n', () => {
      expect(nextPowerOfTwo(2)).toBe(2);
      expect(nextPowerOfTwo(3)).toBe(4);
      expect(nextPowerOfTwo(5)).toBe(8);
      expect(nextPowerOfTwo(8)).toBe(8);
      expect(nextPowerOfTwo(9)).toBe(16);
    });

    it('maps round numbers to correct Ukrainian-friendly stages', () => {
      expect(stageForRound(1, 3)).toBe('quarterfinal');
      expect(stageForRound(2, 3)).toBe('semifinal');
      expect(stageForRound(3, 3)).toBe('final');
      expect(stageForRound(1, 4)).toBe('round_of_16');
    });
  });

  describe('buildStandardSeedPairs', () => {
    it('places seed #1 and seed #2 on opposite halves of an 8-team bracket', () => {
      const pairs = buildStandardSeedPairs(8);
      expect(pairs).toEqual([
        [0, 7],
        [3, 4],
        [1, 6],
        [2, 5],
      ]);
    });
  });

  describe('generateBracketBlueprint', () => {
    it('generates 7 linked matches for an 8-team knockout tournament', () => {
      const blueprint = generateBracketBlueprint(10, [1, 2, 3, 4, 5, 6, 7, 8]);
      expect(blueprint).toHaveLength(7);

      const qfs = blueprint.filter((m) => m.stage === 'quarterfinal');
      const sfs = blueprint.filter((m) => m.stage === 'semifinal');
      const finals = blueprint.filter((m) => m.stage === 'final');

      expect(qfs).toHaveLength(4);
      expect(sfs).toHaveLength(2);
      expect(finals).toHaveLength(1);

      // Перевіряємо, що перші два чвертьфінали ведуть до першого півфіналу
      expect(qfs[0].next_temp_match_id).toBe(sfs[0].tempId);
      expect(qfs[0].next_match_slot).toBe('home');
      expect(qfs[1].next_temp_match_id).toBe(sfs[0].tempId);
      expect(qfs[1].next_match_slot).toBe('away');

      // Обидва півфінали ведуть до фіналу
      expect(sfs[0].next_temp_match_id).toBe(finals[0].tempId);
      expect(sfs[1].next_temp_match_id).toBe(finals[0].tempId);
    });

    it('automatically promotes BYE teams when participant count is not a power of 2 (6 teams)', () => {
      const blueprint = generateBracketBlueprint(10, [101, 102, 103, 104, 105, 106]);
      const qfs = blueprint.filter((m) => m.round === 1);
      const sfs = blueprint.filter((m) => m.round === 2);

      // Топ-2 сіяні (101 і 102) отримують BYE у 1/4 і одразу потрапляють у півфінал
      const byeMatches = qfs.filter((m) => m.status === 'finished');
      expect(byeMatches).toHaveLength(2);
      expect(sfs.some((m) => m.home_team_id === 101)).toBe(true);
      expect(sfs.some((m) => m.home_team_id === 102)).toBe(true);
    });

    it('throws error when fewer than 2 teams are provided', () => {
      expect(() => generateBracketBlueprint(1, [1])).toThrow('щонайменше 2 команди');
    });
  });

  describe('resolveKnockoutWinner', () => {
    it('picks winner by score', () => {
      expect(resolveKnockoutWinner(1, 2, 3, 1)).toBe(1);
      expect(resolveKnockoutWinner(1, 2, 0, 2)).toBe(2);
    });

    it('allows explicit winner_team_id on draw (penalty shootout)', () => {
      expect(resolveKnockoutWinner(1, 2, 2, 2, 2)).toBe(2);
    });

    it('throws on draw without explicit penalty winner', () => {
      expect(() => resolveKnockoutWinner(1, 2, 1, 1)).toThrow('не може бути нічиєї');
    });
  });

  describe('buildTournamentBracketView', () => {
    it('identifies champion once final match is finished', () => {
      const tournament: Tournament = {
        id: 1,
        name: 'Test Cup',
        description: null,
        format: 'knockout',
        max_teams: 4,
        start_date: null,
        end_date: null,
        created_by: 1,
        created_at: '2026-01-01T00:00:00.000Z',
      };
      const teams: Team[] = [
        {
          id: 1,
          name: 'Динамо',
          short_name: 'DYN',
          city: 'Київ',
          primary_color: '#1D4ED8',
          description: null,
          coach_id: 2,
          created_at: '2026-01-01T00:00:00.000Z',
        },
        {
          id: 2,
          name: 'Шахтар',
          short_name: 'SHK',
          city: 'Донецьк',
          primary_color: '#EA580C',
          description: null,
          coach_id: 2,
          created_at: '2026-01-01T00:00:00.000Z',
        },
      ];
      const matches: Match[] = [
        {
          id: 1,
          tournament_id: 1,
          home_team_id: 1,
          away_team_id: 2,
          match_date: null,
          status: 'finished',
          home_score: 2,
          away_score: 1,
          stage: 'final',
          round: 1,
          bracket_slot: 1,
          next_match_id: null,
          next_match_slot: null,
          winner_team_id: 1,
          created_at: '2026-01-01T00:00:00.000Z',
        },
      ];

      const view = buildTournamentBracketView(tournament, matches, teams);
      expect(view.champion?.id).toBe(1);
      expect(view.completed_matches).toBe(1);
      expect(view.rounds).toHaveLength(1);
    });
  });
});
