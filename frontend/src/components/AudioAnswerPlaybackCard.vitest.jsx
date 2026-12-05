import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import AudioAnswerPlaybackCard from './AudioAnswerPlaybackCard';

describe('AudioAnswerPlaybackCard', () => {
  afterEach(() => {
    cleanup();
  });

  it('calculates spoken word telemetry and toggles playback controls', () => {
    const words = Array.from({ length: 30 }, (_, i) => `word${i}`).join(' ');
    render(
      <AudioAnswerPlaybackCard
        index={2}
        question={{ userAnswer: words }}
      />
    );

    expect(screen.getByText(/Verbal Delivery Telemetry · Q3/i)).toBeDefined();
    expect(screen.getByText('30 spoken words · ~13s duration')).toBeDefined();
    expect(screen.getByText(/138 WPM \(Optimal\)/i)).toBeDefined();

    const playBtn = screen.getByTitle('Play audio transcript');
    fireEvent.click(playBtn);
    expect(screen.getByTitle('Pause playback')).toBeDefined();

    fireEvent.click(screen.getByTitle('Reset'));
    expect(screen.getByTitle('Play audio transcript')).toBeDefined();
  });
});
