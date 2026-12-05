import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div data-testid="radar-container">{children}</div>,
  RadarChart: ({ children }) => <div data-testid="radar-chart">{children}</div>,
  PolarGrid: () => null,
  PolarAngleAxis: () => null,
  PolarRadiusAxis: () => null,
  Radar: () => null,
}));

import PlacementCompetencyMatrix from './PlacementCompetencyMatrix';

describe('PlacementCompetencyMatrix', () => {
  afterEach(() => {
    cleanup();
  });

  it('computes cohort average and renders all 5 placement competency dimensions', () => {
    render(
      <PlacementCompetencyMatrix
        result={{
          technicalKnowledgeScore: 90,
          communicationScore: 80,
          relevanceScore: 85,
          clarityScore: 70,
          confidenceScore: 75,
        }}
      />
    );

    expect(screen.getByText('5-Axis Placement Skill Matrix')).toBeDefined();
    expect(screen.getByText('80/100')).toBeDefined();
    expect(screen.getByText('Technical Knowledge')).toBeDefined();
    expect(screen.getByText('Communication')).toBeDefined();
    expect(screen.getByText('Relevance')).toBeDefined();
    expect(screen.getByText('Clarity & Structure')).toBeDefined();
    expect(screen.getByText('Confidence & Poise')).toBeDefined();
    expect(screen.getByText('90%')).toBeDefined();
    expect(screen.getByText('70%')).toBeDefined();
  });

  it('falls back safely to zero scores when result fields are absent', () => {
    render(<PlacementCompetencyMatrix result={{}} />);

    expect(screen.getByText('0/100')).toBeDefined();
    expect(screen.getAllByText('0%').length).toBe(5);
  });
});
