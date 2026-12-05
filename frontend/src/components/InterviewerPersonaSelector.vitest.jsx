import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

const { mockPersonas, stopSpeakingMock, setSelectedPersonaMock, speakMock } = vi.hoisted(() => ({
  mockPersonas: [
    {
      id: 'aria',
      name: 'Aria',
      avatar: 'A',
      accent: 'US English / Clear',
      title: 'Principal Engineer',
      description: 'Structured system design interviewer.',
      previewText: 'Hello, ready for system design?',
      gender: 'Female',
      rate: 1.0,
    },
    {
      id: 'dev',
      name: 'Dev',
      avatar: 'D',
      accent: 'Indian English',
      title: 'Staff SDE',
      description: 'Deep-dive algorithm specialist.',
      previewText: 'Let us walk through complexity.',
      gender: 'Male',
      rate: 1.05,
    },
  ],
  stopSpeakingMock: vi.fn(),
  setSelectedPersonaMock: vi.fn(),
  speakMock: vi.fn(),
}));

vi.mock('../services/voiceInterviewerService', () => ({
  INTERVIEWER_PERSONAS: mockPersonas,
  voiceInterviewerService: {
    stopSpeaking: stopSpeakingMock,
    setSelectedPersona: setSelectedPersonaMock,
    speak: speakMock,
  },
}));

import InterviewerPersonaSelector from './InterviewerPersonaSelector';

describe('InterviewerPersonaSelector', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('selects persona via click or Enter key and triggers voice preview', () => {
    const onSelectPersona = vi.fn();
    render(<InterviewerPersonaSelector selectedPersonaId="aria" onSelectPersona={onSelectPersona} />);

    const radios = screen.getAllByRole('radio');
    expect(radios[0].getAttribute('aria-checked')).toBe('true');
    expect(radios[1].getAttribute('aria-checked')).toBe('false');

    fireEvent.click(screen.getByRole('button', { name: 'Preview Aria voice' }));
    expect(speakMock).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(radios[1], { key: 'Enter' });
    expect(stopSpeakingMock).toHaveBeenCalled();
    expect(setSelectedPersonaMock).toHaveBeenCalledWith('dev');
    expect(onSelectPersona).toHaveBeenCalledWith(mockPersonas[1]);
  });

  it('renders compact pill radiogroup', () => {
    render(<InterviewerPersonaSelector selectedPersonaId="aria" compact activeVoiceStatus="speaking" />);
    expect(screen.getByRole('radiogroup', { name: 'Interviewer Persona Selection' })).toBeDefined();
    expect(screen.getAllByRole('radio').length).toBe(2);
  });
});
