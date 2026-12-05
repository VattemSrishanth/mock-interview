import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import ProctoringHeatmapWidget from './ProctoringHeatmapWidget';

describe('ProctoringHeatmapWidget', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders integrity index, camera status, and collapses/expands via toggle button', () => {
    render(
      <ProctoringHeatmapWidget
        tabSwitches={0}
        windowBlurs={0}
        centerGazePct={94}
        isCameraActive
      />
    );

    expect(screen.getByText('Proctoring Active')).toBeDefined();
    expect(screen.getAllByText('94%').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Integrity Index')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'Collapse integrity HUD' }));
    expect(screen.queryByText('Integrity Index')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Expand integrity HUD' }));
    expect(screen.getByText('Integrity Index')).toBeDefined();
  });
});
