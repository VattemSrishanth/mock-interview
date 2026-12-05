import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const { useAuthMock, navigateMock } = vi.hoisted(() => ({
  useAuthMock: vi.fn(),
  navigateMock: vi.fn(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: useAuthMock,
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

import Navbar from './Navbar';

describe('Navbar', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders Mailbox and Sign In actions for unauthenticated visitors', () => {
    useAuthMock.mockReturnValue({ isAuthenticated: false, isAdmin: false, user: null, logout: vi.fn() });

    render(
      <MemoryRouter>
        <Navbar onOpenCoach={() => {}} />
      </MemoryRouter>
    );

    expect(screen.getByText('Mailbox')).toBeDefined();
    expect(screen.getByText('Sign In')).toBeDefined();
    expect(screen.queryByText('AI Career Coach')).toBeNull();
  });

  it('renders streak badge, Admin link, Coach trigger, and handles Sign Out', () => {
    const logout = vi.fn();
    const onOpenCoach = vi.fn();
    useAuthMock.mockReturnValue({
      isAuthenticated: true,
      isAdmin: true,
      user: { name: 'Vattem', targetRole: 'Backend Engineer', interviewStreak: 7 },
      logout,
    });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Navbar onOpenCoach={onOpenCoach} />
      </MemoryRouter>
    );

    expect(screen.getByText('7 Day Streak')).toBeDefined();
    expect(screen.getByText('Admin')).toBeDefined();
    expect(screen.getByText('Vattem')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /AI Career Coach/i }));
    expect(onOpenCoach).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByTitle('Sign Out'));
    expect(logout).toHaveBeenCalledTimes(1);
    expect(navigateMock).toHaveBeenCalledWith('/');
  });
});
