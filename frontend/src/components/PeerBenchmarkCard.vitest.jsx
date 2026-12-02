import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import PeerBenchmarkCard from './PeerBenchmarkCard';

describe('PeerBenchmarkCard Component', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders nothing when overallScore is null or missing', () => {
    const { container } = render(<PeerBenchmarkCard result={{}} />);
    expect(container.firstChild).toBeNull();
  });

  it('renders Campus Percentile Ranking and obsidian accent badge for valid scores', () => {
    render(
      <PeerBenchmarkCard
        result={{
          overallScore: 80,
          jobRole: 'Backend Engineer',
          technicalKnowledgeScore: 82,
          communicationScore: 78,
          relevanceScore: 85,
          clarityScore: 79,
          confidenceScore: 76,
        }}
      />
    );
    expect(screen.getByText('Peer Cohort Analytics')).toBeDefined();
    expect(screen.getByText('Campus Percentile Ranking')).toBeDefined();
    expect(screen.getByText(/campus candidates/i)).toBeDefined();
  });
});
