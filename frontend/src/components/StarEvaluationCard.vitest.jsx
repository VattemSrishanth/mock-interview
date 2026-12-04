import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import StarEvaluationCard from './StarEvaluationCard';

describe('StarEvaluationCard Component', () => {
  afterEach(() => {
    cleanup();
  });

  it('returns null when starEvaluation prop is missing', () => {
    const { container } = render(<StarEvaluationCard starEvaluation={null} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders all four STAR pillars, verdict, strengths, and improvements', () => {
    render(
      <StarEvaluationCard
        starEvaluation={{
          situationScore: 8,
          situationFeedback: 'Framed production latency incident cleanly.',
          taskScore: 7,
          taskFeedback: 'Owned root-cause isolation SLA.',
          actionScore: 9,
          actionFeedback: 'Added connection pooling and circuit breaker.',
          resultScore: 8,
          resultFeedback: 'Reduced p99 latency by 42%.',
          overallStarScore: 84,
          starVerdict: 'Strong Narrative',
          detectedStrengths: ['Clear ownership', 'Quantified outcome'],
          actionableImprovements: ['Mention rollback threshold earlier'],
        }}
      />
    );

    expect(screen.getByText('Behavioral STAR Technique Analysis')).toBeDefined();
    expect(screen.getByText('Strong Narrative')).toBeDefined();
    expect(screen.getByText('84')).toBeDefined();
    expect(screen.getByText('Situation (S)')).toBeDefined();
    expect(screen.getByText('Task (T)')).toBeDefined();
    expect(screen.getByText('Action (A)')).toBeDefined();
    expect(screen.getByText('Result (R)')).toBeDefined();
    expect(screen.getByText('Clear ownership')).toBeDefined();
    expect(screen.getByText('Mention rollback threshold earlier')).toBeDefined();
  });

  it('renders fallback hints when strength and improvement arrays are empty', () => {
    render(<StarEvaluationCard starEvaluation={{ overallStarScore: 50 }} />);
    expect(screen.getByText('Provide structured STAR detail to unlock strengths.')).toBeDefined();
    expect(screen.getByText('Response satisfies core STAR guidelines.')).toBeDefined();
  });
});
