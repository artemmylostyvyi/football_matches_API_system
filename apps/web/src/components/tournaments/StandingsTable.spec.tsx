import React from 'react';
import '@testing-library/jest-dom/vitest';
import { describe, expect, it } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StandingsTable } from './StandingsTable';
import type { StandingsRow } from '@football/shared';

const rows: StandingsRow[] = [
  {
    position: 1,
    team_id: 1,
    team_name: 'Динамо Київ',
    short_name: 'DYN',
    primary_color: '#1D4ED8',
    played: 3,
    won: 2,
    drawn: 1,
    lost: 0,
    goals_for: 6,
    goals_against: 4,
    goal_difference: 2,
    points: 7,
    form: ['W', 'W', 'D'],
  },
  {
    position: 2,
    team_id: 2,
    team_name: 'Шахтар Донецьк',
    short_name: 'SHK',
    primary_color: '#EA580C',
    played: 3,
    won: 2,
    drawn: 0,
    lost: 1,
    goals_for: 8,
    goals_against: 4,
    goal_difference: 4,
    points: 6,
    form: ['L', 'W', 'W'],
  },
];

describe('StandingsTable', () => {
  it('renders team rankings, points, goal differences, and Ukrainian form pills', () => {
    render(<StandingsTable rows={rows} />);

    expect(screen.getByText('Динамо Київ')).toBeInTheDocument();
    expect(screen.getByText('Шахтар Донецьк')).toBeInTheDocument();
    expect(screen.getByText('+2')).toBeInTheDocument();
    expect(screen.getByText('+4')).toBeInTheDocument();
    expect(screen.getByText('7')).toBeInTheDocument();
    expect(screen.getAllByText('В').length).toBeGreaterThanOrEqual(4);
    expect(screen.getAllByText('Н').length).toBeGreaterThanOrEqual(2);
    expect(screen.getAllByText('П').length).toBeGreaterThanOrEqual(2);
  });
});
