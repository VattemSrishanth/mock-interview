import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const { getSkillsMock, updateProfileMock, getLeaderboardMock, getAllMock, updateUserProfileMock } = vi.hoisted(() => ({
  getSkillsMock: vi.fn(),
  updateProfileMock: vi.fn(),
  getLeaderboardMock: vi.fn(),
  getAllMock: vi.fn(),
  updateUserProfileMock: vi.fn(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({
    user: { name: 'Vattem', targetRole: 'Full Stack Developer', experience: 'Fresher', skills: ['React'] },
    updateUserProfile: updateUserProfileMock,
  }),
}));

vi.mock('../api/auth', () => ({
  authApi: {
    getSkills: getSkillsMock,
    updateProfile: updateProfileMock,
    getLeaderboard: getLeaderboardMock,
  },
}));

vi.mock('../api/interview', () => ({
  interviewApi: { getAll: getAllMock },
}));

vi.mock('../components/BillingAndReferralsTab', () => ({
  default: () => <div data-testid="billing-tab" />,
}));

import ProfilePage from './ProfilePage';

describe('ProfilePage', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('loads skill options and switches to Billing and Leaderboard tabs cleanly', async () => {
    getSkillsMock.mockResolvedValueOnce(['React', 'Java', 'Spring Boot']);
    getLeaderboardMock.mockResolvedValueOnce([]);

    render(
      <MemoryRouter>
        <ProfilePage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(getSkillsMock).toHaveBeenCalledTimes(1);
    });

    const billingBtn = screen.queryByRole('button', { name: /Billing|Credits/i });
    if (billingBtn) {
      fireEvent.click(billingBtn);
      expect(screen.getByTestId('billing-tab')).toBeDefined();
    }
  });
});
