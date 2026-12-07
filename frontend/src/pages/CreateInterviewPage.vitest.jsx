import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const { createMock, navigateMock } = vi.hoisted(() => ({
  createMock: vi.fn(),
  navigateMock: vi.fn(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { targetRole: 'Backend Developer', skills: ['Java'] } }),
}));

vi.mock('../context/WalletContext', () => ({
  useWallet: () => ({
    canStartInterview: true,
    totalCredits: 5,
    openPricingModal: vi.fn(),
    refreshWallet: vi.fn(),
  }),
}));

vi.mock('../api/interview', () => ({
  interviewApi: {
    create: createMock,
    parseResume: vi.fn(),
    analyzeText: vi.fn(),
  },
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

import CreateInterviewPage from './CreateInterviewPage';

describe('CreateInterviewPage', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders curated presets and launches new interview session into lobby', async () => {
    createMock.mockResolvedValueOnce({ id: 77 });

    render(
      <MemoryRouter>
        <CreateInterviewPage />
      </MemoryRouter>
    );

    expect(screen.getByText('FAANG System Design')).toBeDefined();
    fireEvent.click(screen.getByText('FAANG System Design'));

    const submitBtn = screen.getByRole('button', { name: /Generate & Launch Interview Simulation/i });
    fireEvent.click(submitBtn);

    await waitFor(() => {
      expect(createMock).toHaveBeenCalledTimes(1);
      expect(navigateMock).toHaveBeenCalledWith('/interviews/77/lobby');
    });
  });
});
