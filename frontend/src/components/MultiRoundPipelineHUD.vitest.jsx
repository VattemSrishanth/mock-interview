import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import MultiRoundPipelineHUD from './MultiRoundPipelineHUD';

describe('MultiRoundPipelineHUD', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders company banner, cumulative score, stage results, and Offer Extended status', () => {
    render(
      <MultiRoundPipelineHUD
        companyName="Atlassian"
        companyTier="TIER_1_PRODUCT"
        roleTitle="Backend Engineer"
        currentRoundIndex={2}
        cumulativeScore={86.5}
        cutoffThreshold={75}
        status="OFFER_EXTENDED"
        roundResults={[
          { score: 88, passed: true },
          { score: 85, passed: true },
        ]}
      />
    );

    expect(screen.getByText('Atlassian')).toBeDefined();
    expect(screen.getByText('TIER 1 PRODUCT')).toBeDefined();
    expect(screen.getByText('86.5')).toBeDefined();
    expect(screen.getByText('75%')).toBeDefined();
    expect(screen.getByText('Offer Extended')).toBeDefined();
    expect(screen.getByText('88%')).toBeDefined();
    expect(screen.getByText('85%')).toBeDefined();
  });

  it('displays Cutoff Not Met badge when candidate status is REJECTED', () => {
    render(
      <MultiRoundPipelineHUD
        companyName="Amazon"
        cumulativeScore={58}
        cutoffThreshold={75}
        status="REJECTED"
        roundResults={[{ score: 58, passed: false }]}
      />
    );

    expect(screen.getByText('Cutoff Not Met')).toBeDefined();
    expect(screen.getByText('58.0')).toBeDefined();
  });
});
