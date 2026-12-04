import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import SpeechTelemetryWidget from './SpeechTelemetryWidget';

describe('SpeechTelemetryWidget Component', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders nothing when there is no text and recording is inactive', () => {
    const { container } = render(<SpeechTelemetryWidget text="" isRecording={false} />);
    expect(container.firstChild).toBeNull();
  });

  it('displays recording badge and expands clean articulation breakdown', () => {
    render(
      <SpeechTelemetryWidget
        text="Implemented indexed PostgreSQL queries and Redis read-through caching for the checkout pipeline."
        durationSeconds={5}
        isRecording={true}
      />
    );

    expect(screen.getByText('RECORDING')).toBeDefined();
    const toggleBtn = screen.getByRole('button', { name: /Show telemetry breakdown/i });
    fireEvent.click(toggleBtn);
    expect(screen.getByText(/Zero filler words detected/i)).toBeDefined();
  });

  it('lists detected filler words in the expanded breakdown', () => {
    render(
      <SpeechTelemetryWidget
        text="Um basically we used a queue and uh scaled workers like horizontally"
        durationSeconds={12}
        isRecording={false}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Show telemetry breakdown/i }));
    expect(screen.getByText('Detected Verbal Fillers:')).toBeDefined();
  });
});
