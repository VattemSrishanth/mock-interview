import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

vi.mock('../components/SystemDesignCanvas', () => ({
  default: ({ initialScenario }) => <div data-testid="sd-canvas">{initialScenario}</div>,
}));

import SystemDesignStudioPage from './SystemDesignStudioPage';

describe('SystemDesignStudioPage', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders capacity estimator sliders, updates DAU projection, and mounts architecture canvas', () => {
    render(<SystemDesignStudioPage />);

    expect(screen.getByText(/Interactive System Design/i)).toBeDefined();
    expect(screen.getByText('2.5M Users')).toBeDefined();
    expect(screen.getByTestId('sd-canvas').textContent).toBe('tinyurl');

    const sliders = screen.getAllByRole('slider');
    fireEvent.change(sliders[0], { target: { value: '5000000' } });
    expect(screen.getByText('5.0M Users')).toBeDefined();
  });
});
