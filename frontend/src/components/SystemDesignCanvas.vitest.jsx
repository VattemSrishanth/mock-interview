import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import SystemDesignCanvas from './SystemDesignCanvas';

describe('SystemDesignCanvas', () => {
  afterEach(() => {
    cleanup();
    vi.useRealTimers();
    vi.clearAllMocks();
  });

  it('adds architecture blocks, switches presets, and evaluates design heuristics', () => {
    vi.useFakeTimers();
    const onEvaluate = vi.fn();

    render(<SystemDesignCanvas initialScenario="tinyurl" onEvaluate={onEvaluate} />);

    expect(screen.getByText('System Architecture Whiteboard')).toBeDefined();
    fireEvent.click(screen.getByRole('button', { name: 'Load Balancer' }));
    expect(screen.getAllByText('Load Balancer').length).toBeGreaterThanOrEqual(2);

    fireEvent.click(screen.getByRole('button', { name: 'Uber Dispatch' }));
    fireEvent.click(screen.getByRole('button', { name: /Analyze Architecture/i }));

    vi.advanceTimersByTime(450);
    expect(onEvaluate).toHaveBeenCalledTimes(1);
    const payload = onEvaluate.mock.calls[0][0];
    expect(typeof payload.score).toBe('number');
    expect(Array.isArray(payload.nodes)).toBe(true);
  });
});
