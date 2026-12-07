import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const { getAllMock, getAnalyticsMock, navigateMock } = vi.hoisted(() => ({
  getAllMock: vi.fn(),
  getAnalyticsMock: vi.fn(),
  navigateMock: vi.fn(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { name: 'Vattem Srishanth', interviewStreak: 6 } }),
}));

vi.mock('../api/interview', () => ({
  interviewApi: { getAll: getAllMock },
}));

vi.mock('../api/analytics', () => ({
  analyticsApi: { getAnalytics: getAnalyticsMock },
}));

vi.mock('../components/DailyPracticeWorkoutWidget', () => ({ default: () => <div data-testid="daily-workout" /> }));
vi.mock('../components/PlacementCompanySelectorModal', () => ({ default: () => null }));
vi.mock('../components/ResumeAlignmentDrawer', () => ({ default: () => null }));
vi.mock('../components/QuestionBookmarkDeckModal', () => ({ default: () => null }));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

import DashboardPage from './DashboardPage';

describe('DashboardPage', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('greets candidate, computes Tier-1 readiness tier, and opens AI coach drawer', async () => {
    getAllMock.mockResolvedValueOnce([
      { id: 1, jobRole: 'Backend Engineer', status: 'COMPLETED', overallScore: 90, createdAt: '2026-12-06T10:00:00Z' },
    ]);
    getAnalyticsMock.mockResolvedValueOnce({
      completedInterviews: 3,
      totalInterviews: 4,
      averageScore: 88,
      bestScore: 94,
      currentStreak: 9,
    });

    const onOpenCoach = vi.fn();
    render(
      <MemoryRouter>
        <DashboardPage onOpenCoach={onOpenCoach} />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Good to see you, Vattem/i)).toBeDefined();
      expect(screen.getByText('FAANG / Tier-1 Ready')).toBeDefined();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Ask career coach' }));
    expect(onOpenCoach).toHaveBeenCalledTimes(1);
    expect(screen.getByTestId('daily-workout')).toBeDefined();
  });
});
