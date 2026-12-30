import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, expect, it, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TournamentBracketView } from './TournamentBracket';
import type { TournamentBracket } from '@football/shared';

const emptyBracket: TournamentBracket = {
  tournament_id: 3,
  tournament_name: 'Зимовий Суперкубок',
  format: 'knockout',
  total_rounds: 0,
  rounds: [],
  champion: null,
  completed_matches: 0,
  total_matches: 0,
};

const populatedBracket: TournamentBracket = {
  tournament_id: 1,
  tournament_name: 'Кубок України 2026',
  format: 'knockout',
  total_rounds: 2,
  completed_matches: 2,
  total_matches: 3,
  champion: {
    id: 1,
    name: 'Динамо Київ',
    short_name: 'DYN',
    city: 'Київ',
    primary_color: '#1D4ED8',
    description: null,
    coach_id: 2,
    created_at: '2026-04-01T10:00:00.000Z',
  },
  rounds: [
    {
      round: 1,
      stage: 'semifinal',
      label: 'Півфінал',
      matches: [
        {
          id: 10,
          tournament_id: 1,
          home_team_id: 1,
          away_team_id: 2,
          match_date: '2026-05-01T16:00:00.000Z',
          status: 'finished',
          home_score: 2,
          away_score: 1,
          stage: 'semifinal',
          round: 1,
          bracket_slot: 1,
          next_match_id: 11,
          next_match_slot: 'home',
          winner_team_id: 1,
          created_at: '2026-04-01T10:00:00.000Z',
          home_team_name: 'Динамо Київ',
          home_team_short_name: 'DYN',
          home_team_color: '#1D4ED8',
          away_team_name: 'Шахтар Донецьк',
          away_team_short_name: 'SHK',
          away_team_color: '#EA580C',
        },
      ],
    },
  ],
};

describe('TournamentBracketView', () => {
  it('renders empty state and triggers generate callback for admin', () => {
    const onGenerate = vi.fn();
    render(
      <TournamentBracketView
        bracket={emptyBracket}
        canManage={true}
        onGenerateBracket={onGenerate}
      />,
    );

    const button = screen.getByRole('button', { name: /Згенерувати сітку плей-оф/i });
    fireEvent.click(button);
    expect(onGenerate).toHaveBeenCalledWith(false);
  });

  it('renders bracket rounds, champion card, and triggers edit match for admin', () => {
    const onEdit = vi.fn();
    render(
      <TournamentBracketView
        bracket={populatedBracket}
        canManage={true}
        onEditMatch={onEdit}
      />,
    );

    expect(screen.getByText('Півфінал')).toBeInTheDocument();
    expect(screen.getAllByText('Динамо Київ').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Шахтар Донецьк')).toBeInTheDocument();
    expect(screen.getByText(/Володар трофею/i)).toBeInTheDocument();

    const editBtn = screen.getByRole('button', { name: /Оновити рахунок/i });
    fireEvent.click(editBtn);
    expect(onEdit).toHaveBeenCalledWith(populatedBracket.rounds[0].matches[0]);
  });
});
