import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const { useAuthMock, useThemeMock, navigateMock } = vi.hoisted(() => ({
  useAuthMock: vi.fn(),
  useThemeMock: vi.fn(),
  navigateMock: vi.fn(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: useAuthMock,
}));

vi.mock('../context/ThemeContext', () => ({
  useTheme: useThemeMock,
}));

vi.mock('./WalletCreditBadge', () => ({
  default: ({ collapsed }) => <div data-testid="wallet-badge">{collapsed ? 'C' : 'Credits'}</div>,
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

import Sidebar from './Sidebar';

describe('Sidebar', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders public top bar when unauthenticated and toggles theme', () => {
    const toggleTheme = vi.fn();
    useAuthMock.mockReturnValue({ isAuthenticated: false, user: null, isAdmin: false, logout: vi.fn() });
    useThemeMock.mockReturnValue({ theme: 'dark', toggleTheme });

    render(
      <MemoryRouter>
        <Sidebar />
      </MemoryRouter>
    );

    expect(screen.getByText('Sign in')).toBeDefined();
    expect(screen.getByText('Get started')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Toggle light and dark theme' }));
    expect(toggleTheme).toHaveBeenCalledTimes(1);
  });

  it('renders workspace links including Admin for admins and triggers callbacks', () => {
    const logout = vi.fn();
    const toggleTheme = vi.fn();
    const onOpenCoach = vi.fn();
    const onCollapsedChange = vi.fn();

    useAuthMock.mockReturnValue({
      isAuthenticated: true,
      isAdmin: true,
      user: { name: 'Srishanth' },
      logout,
    });
    useThemeMock.mockReturnValue({ theme: 'dark', toggleTheme });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Sidebar onOpenCoach={onOpenCoach} onCollapsedChange={onCollapsedChange} />
      </MemoryRouter>
    );

    expect(screen.getByText('Srishanth')).toBeDefined();
    expect(screen.getByText('Admin')).toBeDefined();

    fireEvent.click(screen.getByTitle('Collapse navigation'));
    expect(onCollapsedChange).toHaveBeenCalledWith(true);

    fireEvent.click(screen.getByTitle('Career coach'));
    expect(onOpenCoach).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Sign out/i }));
    expect(logout).toHaveBeenCalledTimes(1);
    expect(navigateMock).toHaveBeenCalledWith('/');
  });
});
