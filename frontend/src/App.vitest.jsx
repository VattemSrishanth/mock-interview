import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const { useAuthMock } = vi.hoisted(() => ({
  useAuthMock: vi.fn(),
}));

vi.mock('./context/AuthContext', () => ({
  useAuth: useAuthMock,
}));

vi.mock('./components/CloudConnectivityBanner', () => ({ default: () => null }));
vi.mock('./components/Sidebar', () => ({ default: () => <nav data-testid="sidebar" /> }));
vi.mock('./components/Footer', () => ({ default: () => <footer data-testid="footer" /> }));
vi.mock('./components/AiCoachDrawer', () => ({ default: () => null }));
vi.mock('./components/PricingPlansModal', () => ({ default: () => null }));
vi.mock('./components/UpiCheckoutModal', () => ({ default: () => null }));
vi.mock('./components/ProtectedRoute', () => ({
  default: ({ children, requireAdmin }) => <div data-testid={requireAdmin ? 'admin-guard' : 'auth-guard'}>{children}</div>,
}));
vi.mock('./pages/LandingPage', () => ({ default: () => <div>Landing View</div> }));
vi.mock('./pages/LoginPage', () => ({ default: () => <div>Login View</div> }));
vi.mock('./pages/DashboardPage', () => ({ default: () => <div>Dashboard View</div> }));
vi.mock('./pages/AdminPage', () => ({ default: () => <div>Admin View</div> }));

import App from './App';

describe('App routing', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders public landing route and redirects unknown routes back to landing', async () => {
    useAuthMock.mockReturnValue({ isAuthenticated: false });

    render(
      <MemoryRouter initialEntries={['/unknown-path']}>
        <App />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Landing View')).toBeDefined();
    });
  });

  it('renders guarded dashboard route when authenticated', async () => {
    useAuthMock.mockReturnValue({ isAuthenticated: true });

    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <App />
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByTestId('auth-guard')).toBeDefined();
      expect(screen.getByText('Dashboard View')).toBeDefined();
    });
  });
});
