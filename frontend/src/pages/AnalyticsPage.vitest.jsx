import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const { getAnalyticsMock } = vi.hoisted(() => ({
  getAnalyticsMock: vi.fn(),
}));

vi.mock('../api/analytics', () => ({
  analyticsApi: {
    getAnalytics: getAnalyticsMock,
  },
}));

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div data-testid="chart-container">{children}</div>,
  BarChart: ({ children }) => <div>{children}</div>,
  AreaChart: ({ children }) => <svg>{children}</svg>,
  Bar: () => null,
  Area: () => null,
  XAxis: () => null,
  YAxis: () => null,
  Tooltip: () => null,
  CartesianGrid: () => null,
}));

import AnalyticsPage from './AnalyticsPage';

describe('AnalyticsPage', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders empty state CTA when user has no completed mock interviews', async () => {
    getAnalyticsMock.mockResolvedValueOnce({ completedInterviews: 0, totalInterviews: 0 });

    render(
      <MemoryRouter>
        <AnalyticsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('No Completed Mock Interviews Yet')).toBeDefined();
      expect(screen.getByRole('link', { name: /Start First Mock Simulation/i }).getAttribute('href')).toBe('/create');
    });
  });

  it('renders analytics metrics and triggers JSON and CSV exports when interviews exist', async () => {
    getAnalyticsMock.mockResolvedValueOnce({
      totalInterviews: 4,
      completedInterviews: 3,
      averageScore: 84,
      bestScore: 91,
      currentStreak: 5,
      skillWisePerformance: [{ skill: 'System Design', score: 85, evaluated: 6 }],
      performanceOverTime: [{ date: '2026-12-05', score: 84, technical: 86, communication: 82 }],
    });

    const createObjectUrlMock = vi.fn(() => 'blob:analytics');
    const revokeObjectUrlMock = vi.fn();
    global.URL.createObjectURL = createObjectUrlMock;
    global.URL.revokeObjectURL = revokeObjectUrlMock;
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(
      <MemoryRouter>
        <AnalyticsPage />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Performance & Readiness Analytics')).toBeDefined();
      expect(screen.getByRole('button', { name: /Export JSON/i })).toBeDefined();
    });

    fireEvent.click(screen.getByRole('button', { name: /Export JSON/i }));
    fireEvent.click(screen.getByRole('button', { name: /Export CSV/i }));

    expect(createObjectUrlMock).toHaveBeenCalledTimes(2);
    expect(revokeObjectUrlMock).toHaveBeenCalledTimes(2);
    clickSpy.mockRestore();
  });
});
