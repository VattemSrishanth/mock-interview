import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import RecruiterPipelineDrawer from './RecruiterPipelineDrawer';

describe('RecruiterPipelineDrawer', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  const candidate = {
    applicationId: 'APP-7',
    candidateName: 'Ananya Rao',
    candidateEmail: 'ananya@example.com',
    overallScore: 91,
    percentileRank: 95,
    hiringVerdict: 'STRONG HIRE',
    stage: 'SCREENING_PASSED',
    proctoringVerified: true,
    topSkills: ['Distributed Systems', 'Spring Boot'],
    certificateSignature: 'sig-abc-9981',
    targetCompany: 'Razorpay',
  };

  it('renders candidate pipeline stage, advances next stage, and dismisses on Escape', async () => {
    const onClose = vi.fn();
    const onAdvanceStage = vi.fn().mockResolvedValue(undefined);

    render(
      <RecruiterPipelineDrawer
        isOpen
        onClose={onClose}
        candidate={candidate}
        onAdvanceStage={onAdvanceStage}
      />
    );

    expect(screen.getByText('Ananya Rao')).toBeDefined();
    expect(screen.getByText('91%')).toBeDefined();
    expect(screen.getByText('Top 5%')).toBeDefined();
    expect(screen.getByText('Distributed Systems')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /Advance/i }));
    await waitFor(() => {
      expect(onAdvanceStage).toHaveBeenCalledWith('APP-7', 'TECHNICAL_ROUND');
    });

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
