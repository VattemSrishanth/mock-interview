import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

const { getDailyWorkoutMock } = vi.hoisted(() => ({
  getDailyWorkoutMock: vi.fn(),
}));

vi.mock('../api/assessment', () => ({
  default: {
    getDailyWorkout: getDailyWorkoutMock,
  },
}));

import DailyPracticeWorkoutWidget from './DailyPracticeWorkoutWidget';

describe('DailyPracticeWorkoutWidget', () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('falls back to local daily challenge when offline and awards XP on right answer', async () => {
    getDailyWorkoutMock.mockRejectedValueOnce(new Error('Offline'));

    render(<DailyPracticeWorkoutWidget />);

    await waitFor(() => {
      expect(screen.getByText(/System Scalability & Database Indexing/i)).toBeDefined();
    });

    fireEvent.click(screen.getByText(/B-Trees efficiently support range queries/i));

    expect(screen.getByText(/50 XP/i)).toBeDefined();
    expect(screen.getByText('1 Day Streak')).toBeDefined();
  });
});
