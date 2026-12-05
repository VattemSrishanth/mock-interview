import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

const { checkBackendHealthMock } = vi.hoisted(() => ({
  checkBackendHealthMock: vi.fn(),
}));

vi.mock('../utils/healthCheckUtils', () => ({
  checkBackendHealth: checkBackendHealthMock,
}));

import { useSystemHealth } from './useSystemHealth';

function HealthHarness({ pollingInterval = 0 }) {
  const { isOnline, isChecking, latency, status, checkHealth } = useSystemHealth(pollingInterval);
  return (
    <div>
      <span data-testid="online">{String(isOnline)}</span>
      <span data-testid="checking">{String(isChecking)}</span>
      <span data-testid="latency">{latency === null ? 'none' : String(latency)}</span>
      <span data-testid="status">{status}</span>
      <button onClick={checkHealth}>Recheck</button>
    </div>
  );
}

describe('useSystemHealth', () => {
  beforeEach(() => {
    checkBackendHealthMock.mockReset();
  });

  afterEach(() => {
    cleanup();
  });

  it('updates health telemetry on mount and subsequent manual check', async () => {
    checkBackendHealthMock
      .mockResolvedValueOnce({ isOnline: true, latencyMs: 42, status: 'UP' })
      .mockResolvedValueOnce({ isOnline: false, latencyMs: null, status: 'DOWN' });

    render(<HealthHarness pollingInterval={0} />);

    await waitFor(() => {
      expect(screen.getByTestId('latency').textContent).toBe('42');
      expect(screen.getByTestId('online').textContent).toBe('true');
      expect(screen.getByTestId('status').textContent).toBe('UP');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Recheck' }));

    await waitFor(() => {
      expect(screen.getByTestId('online').textContent).toBe('false');
      expect(screen.getByTestId('latency').textContent).toBe('none');
      expect(screen.getByTestId('status').textContent).toBe('DOWN');
    });

    expect(checkBackendHealthMock).toHaveBeenCalledWith(5000);
    expect(checkBackendHealthMock).toHaveBeenCalledTimes(2);
  });
});
