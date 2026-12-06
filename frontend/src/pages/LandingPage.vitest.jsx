import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const { useAuthMock } = vi.hoisted(() => ({
  useAuthMock: vi.fn(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: useAuthMock,
}));

import LandingPage from './LandingPage';

describe('LandingPage', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders guest CTAs, switches track prompts, and copies active prompt', async () => {
    useAuthMock.mockReturnValue({ isAuthenticated: false });
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Deterministic Technical Interview Benchmarking')).toBeDefined();
    expect(screen.getByRole('link', { name: /Start a practice session/i }).getAttribute('href')).toBe('/register');

    fireEvent.click(screen.getByRole('button', { name: 'System Design' }));
    fireEvent.click(screen.getByRole('button', { name: /Copy/i }));

    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(expect.stringContaining('Design a rate limiter for a global API'));
      expect(screen.getByText('Copied')).toBeDefined();
    });
  });

  it('routes authenticated users toward dashboard and session creation', () => {
    useAuthMock.mockReturnValue({ isAuthenticated: true });

    render(
      <MemoryRouter>
        <LandingPage />
      </MemoryRouter>
    );

    expect(screen.getByRole('link', { name: /Open dashboard/i }).getAttribute('href')).toBe('/dashboard');
    expect(screen.getByRole('link', { name: /Configure interview/i }).getAttribute('href')).toBe('/create');
  });
});
