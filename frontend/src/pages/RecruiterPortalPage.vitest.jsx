import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

const { getApplicationsMock, createCampusInviteMock } = vi.hoisted(() => ({
  getApplicationsMock: vi.fn(),
  createCampusInviteMock: vi.fn(),
}));

vi.mock('../api/recruiter', () => ({
  default: {
    getApplications: getApplicationsMock,
    advanceStage: vi.fn(),
    createCampusInvite: createCampusInviteMock,
  },
}));

vi.mock('../components/RecruiterPipelineDrawer', () => ({ default: () => null }));
vi.mock('../components/ProctoringHeatmapWidget', () => ({ default: () => <div data-testid="proctoring-hud" /> }));

import RecruiterPortalPage from './RecruiterPortalPage';

describe('RecruiterPortalPage', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('falls back to sample applicant roster on API failure and copies campus invite URL safely', async () => {
    getApplicationsMock.mockRejectedValueOnce(new Error('Offline'));
    createCampusInviteMock.mockResolvedValueOnce({ inviteUrl: 'https://intervai.app/invite/iit-01' });
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<RecruiterPortalPage />);

    await waitFor(() => {
      expect(screen.getByText('Srishanth Vattem')).toBeDefined();
      expect(screen.getByText('Priya Sharma')).toBeDefined();
    });

    fireEvent.click(screen.getByRole('button', { name: /Generate Token/i }));
    await waitFor(() => {
      expect(screen.getByText('https://intervai.app/invite/iit-01')).toBeDefined();
    });

    fireEvent.click(screen.getByRole('button', { name: /Copy Link/i }));
    expect(writeText).toHaveBeenCalledWith('https://intervai.app/invite/iit-01');
  });
});
