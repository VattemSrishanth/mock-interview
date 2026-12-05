import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import InterviewFocusMonitorWidget from './InterviewFocusMonitorWidget';

describe('InterviewFocusMonitorWidget', () => {
  afterEach(() => {
    cleanup();
    Object.defineProperty(document, 'hidden', { value: false, configurable: true });
    vi.clearAllMocks();
  });

  it('shows verified integrity initially and detects window blur and hidden visibility switches', () => {
    const onFocusWarning = vi.fn();
    render(<InterviewFocusMonitorWidget elapsedSeconds={90} isRecording onFocusWarning={onFocusWarning} />);

    expect(screen.getByText('INTEGRITY VERIFIED')).toBeDefined();
    expect(screen.getByText('01:30')).toBeDefined();
    expect(screen.getByText('REC LIVE')).toBeDefined();

    fireEvent(window, new Event('blur'));
    expect(screen.getByText('FOCUS LOST')).toBeDefined();

    Object.defineProperty(document, 'hidden', { value: true, configurable: true });
    fireEvent(document, new Event('visibilitychange'));
    expect(onFocusWarning).toHaveBeenCalledWith(1);

    Object.defineProperty(document, 'hidden', { value: false, configurable: true });
    fireEvent(document, new Event('visibilitychange'));
    expect(screen.getByText('1 TAB SWITCH')).toBeDefined();
  });
});
