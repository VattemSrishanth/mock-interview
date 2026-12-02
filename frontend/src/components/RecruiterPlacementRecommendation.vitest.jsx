import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import RecruiterPlacementRecommendation from './RecruiterPlacementRecommendation';

describe('RecruiterPlacementRecommendation Component', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders STRONG HIRE verdict for scores >= 85', () => {
    render(<RecruiterPlacementRecommendation result={{ overallScore: 91 }} />);
    expect(screen.getByText('STRONG HIRE')).toBeDefined();
    expect(screen.getByText('Top 5% Placement Ready')).toBeDefined();
  });

  it('renders HIRE / RECOMMEND with obsidian orange accent for scores 70-84', () => {
    render(<RecruiterPlacementRecommendation result={{ overallScore: 76 }} />);
    const badge = screen.getByText('HIRE / RECOMMEND');
    expect(badge).toBeDefined();
    expect(badge.className).toContain('border-orange-500/30');
    expect(screen.getByText('Competitive Engineering Candidate')).toBeDefined();
  });

  it('renders LEAN HIRE and DEVELOPING tiers accurately', () => {
    const { rerender } = render(<RecruiterPlacementRecommendation result={{ overallScore: 55 }} />);
    expect(screen.getByText('LEAN HIRE / PRACTICE')).toBeDefined();

    rerender(<RecruiterPlacementRecommendation result={{ overallScore: 40 }} />);
    expect(screen.getByText('DEVELOPING')).toBeDefined();
  });

  it('uses primary weakness or safe fallback in the 7-day acceleration roadmap', () => {
    const { rerender } = render(
      <RecruiterPlacementRecommendation
        result={{ overallScore: 72, weaknesses: ['Distributed caching strategies'] }}
      />
    );
    expect(
      screen.getByText(/Deep dive into Distributed caching strategies and study model answers\./)
    ).toBeDefined();

    rerender(<RecruiterPlacementRecommendation result={null} />);
    expect(screen.getByText('DEVELOPING')).toBeDefined();
    expect(
      screen.getByText(/Deep dive into Technical Fundamentals & Code Complexity and study model answers\./)
    ).toBeDefined();
  });
});
