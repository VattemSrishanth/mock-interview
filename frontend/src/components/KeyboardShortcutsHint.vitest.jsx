import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import KeyboardShortcutsHint from './KeyboardShortcutsHint';

describe('KeyboardShortcutsHint', () => {
  afterEach(() => {
    cleanup();
  });

  it('toggles the shortcut dialog open and closed via button clicks', () => {
    render(<KeyboardShortcutsHint />);

    const toggle = screen.getByRole('button', { name: 'Toggle keyboard shortcuts' });
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
    expect(screen.queryByRole('dialog')).toBeNull();

    fireEvent.click(toggle);
    expect(toggle.getAttribute('aria-expanded')).toBe('true');
    expect(screen.getByRole('dialog', { name: 'Interview keyboard shortcuts' })).toBeDefined();
    expect(screen.getByText('Submit current response')).toBeDefined();
    expect(screen.getByText('Ctrl')).toBeDefined();
    expect(screen.getByText('Enter')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'Close shortcuts' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(toggle.getAttribute('aria-expanded')).toBe('false');
  });

  it('dismisses the open shortcut dialog on Escape key and renders custom shortcuts', () => {
    render(
      <KeyboardShortcutsHint
        shortcuts={[{ keys: ['Space'], action: 'Pause recording' }]}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Toggle keyboard shortcuts' }));
    expect(screen.getByText('Pause recording')).toBeDefined();
    expect(screen.getByText('Space')).toBeDefined();

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});
