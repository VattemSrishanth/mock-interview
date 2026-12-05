import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

const { alignResumeMock } = vi.hoisted(() => ({
  alignResumeMock: vi.fn(),
}));

vi.mock('../api/placement', () => ({
  placementApi: {
    alignResume: alignResumeMock,
  },
}));

import ResumeAlignmentDrawer from './ResumeAlignmentDrawer';

describe('ResumeAlignmentDrawer', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('populates sample resume, runs ATS track alignment, launches recommended mock, and closes on Escape', async () => {
    alignResumeMock.mockResolvedValueOnce({
      matchPercentage: 88,
      alignmentTier: 'STRONG MATCH',
      suggestedInterviewDifficulty: 'HARD',
      executiveSummary: 'Strong Java and React alignment.',
      identifiedSkills: ['Java', 'React'],
      missingKeySkills: ['Kubernetes'],
      recommendedInterviewTracks: ['Full Stack System Round'],
    });

    const onClose = vi.fn();
    const onLaunchTrack = vi.fn();
    render(
      <ResumeAlignmentDrawer isOpen onClose={onClose} onLaunchTrack={onLaunchTrack} />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Paste Sample Tech Resume' }));
    fireEvent.click(screen.getByRole('button', { name: /Run ATS Track Alignment/i }));

    await waitFor(() => {
      expect(screen.getByText('88%')).toBeDefined();
      expect(screen.getByText('STRONG MATCH')).toBeDefined();
      expect(screen.getByText('Kubernetes')).toBeDefined();
    });

    fireEvent.click(screen.getByRole('button', { name: /Launch Mock/i }));
    expect(onLaunchTrack).toHaveBeenCalledWith('Full Stack System Round', 'HARD');
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
