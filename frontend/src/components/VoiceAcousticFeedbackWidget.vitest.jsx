import React from 'react';
import { describe, it, expect, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import VoiceAcousticFeedbackWidget from './VoiceAcousticFeedbackWidget';

describe('VoiceAcousticFeedbackWidget', () => {
  afterEach(() => {
    cleanup();
  });

  it('classifies speech cadence tiers, mic status, and toggles collapsible panel', () => {
    render(<VoiceAcousticFeedbackWidget wpm={148} isMicActive />);

    expect(screen.getByText('Optimal (130-165)')).toBeDefined();
    expect(screen.getByText('148')).toBeDefined();
    expect(screen.getByText('Listening')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'Collapse cadence HUD' }));
    expect(screen.queryByText('Speech Cadence')).toBeNull();

    fireEvent.click(screen.getByRole('button', { name: 'Expand cadence HUD' }));
    expect(screen.getByText('Speech Cadence')).toBeDefined();
  });

  it('shows Rushed warning when wpm exceeds 190 and Muted state when mic is off', () => {
    render(<VoiceAcousticFeedbackWidget wpm={205} isMicActive={false} />);

    expect(screen.getByText('Rushed (>190)')).toBeDefined();
    expect(screen.getByText('Muted')).toBeDefined();
  });
});
