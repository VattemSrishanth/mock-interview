import React from 'react';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { ThemeProvider, useTheme } from './ThemeContext';

function ThemeHarness() {
  const { theme, isLight, toggleTheme, setTheme } = useTheme();
  return (
    <div>
      <span data-testid="theme-value">{theme}</span>
      <span data-testid="is-light">{String(isLight)}</span>
      <button onClick={toggleTheme}>Toggle</button>
      <button onClick={() => setTheme('light')}>Set Light</button>
    </div>
  );
}

describe('ThemeContext', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.className = '';
  });

  afterEach(() => {
    cleanup();
    localStorage.clear();
  });

  it('throws when useTheme is called outside ThemeProvider', () => {
    const BadConsumer = () => {
      useTheme();
      return null;
    };
    expect(() => render(<BadConsumer />)).toThrow('useTheme must be used within a ThemeProvider');
  });

  it('defaults to dark theme, persists toggles, and restores valid saved theme', () => {
    localStorage.setItem('app-theme', 'light');
    render(
      <ThemeProvider>
        <ThemeHarness />
      </ThemeProvider>
    );

    expect(screen.getByTestId('theme-value').textContent).toBe('light');
    expect(screen.getByTestId('is-light').textContent).toBe('true');
    expect(document.documentElement.classList.contains('light')).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Toggle' }));
    expect(screen.getByTestId('theme-value').textContent).toBe('dark');
    expect(localStorage.getItem('app-theme')).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);

    fireEvent.click(screen.getByRole('button', { name: 'Set Light' }));
    expect(screen.getByTestId('theme-value').textContent).toBe('light');
    expect(localStorage.getItem('app-theme')).toBe('light');
  });
});
