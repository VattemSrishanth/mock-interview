import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, cleanup } from '@testing-library/react';
import LiveAudioWave from './LiveAudioWave';

describe('LiveAudioWave', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders audio standby state by default with 18 equalizer bars', () => {
    const { container } = render(<LiveAudioWave />);
    const region = screen.getByRole('region', { name: 'Live audio wave status: AUDIO STANDBY' });

    expect(region.getAttribute('data-audio-state')).toBe('standby');
    expect(screen.getByText('AUDIO STANDBY')).toBeDefined();
    expect(container.querySelectorAll('span.rounded-full.w-1').length).toBe(18);
  });

  it('renders active microphone state and dynamic meter scaling when isActive is true', () => {
    const { container } = render(<LiveAudioWave isActive audioLevel={0.8} />);
    const region = screen.getByRole('region', { name: 'Live audio wave status: CANDIDATE MIC ACTIVE' });

    expect(region.getAttribute('data-audio-state')).toBe('active');
    expect(screen.getByText('CANDIDATE MIC ACTIVE')).toBeDefined();
    const animatedBars = container.querySelectorAll('.audio-meter-bar');
    expect(animatedBars.length).toBe(18);
  });

  it('renders AI speaking state and supports hiding the status label', () => {
    render(<LiveAudioWave isAiSpeaking showStatusLabel={false} />);
    const region = screen.getByRole('region', { name: 'Live audio wave status: INTERVIEWER SPEAKING' });

    expect(region.getAttribute('data-audio-state')).toBe('speaking');
    expect(screen.queryByText('INTERVIEWER SPEAKING')).toBeNull();
  });
});
