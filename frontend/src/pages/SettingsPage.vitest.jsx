import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const { useAuthMock, useThemeMock, updateProfileMock, navigateMock } = vi.hoisted(() => ({
  useAuthMock: vi.fn(),
  useThemeMock: vi.fn(),
  updateProfileMock: vi.fn(),
  navigateMock: vi.fn(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: useAuthMock,
}));

vi.mock('../context/ThemeContext', () => ({
  useTheme: useThemeMock,
}));

vi.mock('../api/auth', () => ({
  authApi: {
    updateProfile: updateProfileMock,
  },
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

import SettingsPage, { getSavedQuestionCount } from './SettingsPage';

describe('SettingsPage', () => {
  afterEach(() => {
    cleanup();
    localStorage.clear();
    vi.clearAllMocks();
  });

  it('validates saved question count fallback and persists interview defaults', async () => {
    localStorage.setItem('default-interview-question-count', '999');
    expect(getSavedQuestionCount()).toBe(5);
    localStorage.setItem('default-interview-question-count', '8');
    expect(getSavedQuestionCount()).toBe(8);

    const updateUserProfile = vi.fn();
    const logout = vi.fn();
    const setTheme = vi.fn();
    useAuthMock.mockReturnValue({
      user: { name: 'Srishanth', email: 's@test.com', targetRole: 'Backend Developer', experience: 'Fresher' },
      updateUserProfile,
      logout,
    });
    useThemeMock.mockReturnValue({ theme: 'dark', setTheme });
    updateProfileMock.mockResolvedValueOnce({ name: 'Srishanth', targetRole: 'Backend Developer' });

    render(
      <MemoryRouter>
        <SettingsPage />
      </MemoryRouter>
    );

    expect(screen.getByText('Signed in as s@test.com')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: /Daylight/i }));
    expect(setTheme).toHaveBeenCalledWith('light');

    fireEvent.click(screen.getByRole('button', { name: /Save defaults/i }));

    await waitFor(() => {
      expect(updateProfileMock).toHaveBeenCalledTimes(1);
      expect(updateUserProfile).toHaveBeenCalledTimes(1);
      expect(screen.getByRole('status').textContent).toContain('Interview defaults saved');
    });

    fireEvent.click(screen.getByRole('button', { name: /Sign out/i }));
    expect(logout).toHaveBeenCalledTimes(1);
    expect(navigateMock).toHaveBeenCalledWith('/');
  });
});
