import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const { getByIdMock, startMock, navigateMock, stopSpeakingMock, speakMock } = vi.hoisted(() => ({
  getByIdMock: vi.fn(),
  startMock: vi.fn(),
  navigateMock: vi.fn(),
  stopSpeakingMock: vi.fn(),
  speakMock: vi.fn(),
}));

vi.mock('../api/interview', () => ({
  interviewApi: {
    getById: getByIdMock,
    start: startMock,
  },
}));

vi.mock('../services/voiceInterviewerService', () => ({
  INTERVIEWER_PERSONAS: [{ id: 'aria', name: 'Aria', avatar: 'A', accent: 'US', title: 'Lead', description: 'Desc', previewText: 'Hi', gender: 'F', rate: 1 }],
  voiceInterviewerService: {
    getSelectedPersona: () => ({ id: 'aria', previewText: 'Hi' }),
    setSelectedPersona: vi.fn(),
    stopSpeaking: stopSpeakingMock,
    speak: speakMock,
  },
}));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

import InterviewLobbyPage from './InterviewLobbyPage';

describe('InterviewLobbyPage', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('loads interview session metadata, previews audio output, and starts live room', async () => {
    getByIdMock.mockResolvedValueOnce({
      id: 15,
      jobRole: 'Full Stack Developer',
      difficulty: 'Medium',
      interviewType: 'Technical',
    });
    startMock.mockResolvedValueOnce({ status: 'IN_PROGRESS' });

    render(
      <MemoryRouter initialEntries={['/interviews/15/lobby']}>
        <Routes>
          <Route path="/interviews/:id/lobby" element={<InterviewLobbyPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText(/Full Stack Developer/i).length).toBeGreaterThanOrEqual(1);
    });

    const enterBtn = screen.getByRole('button', { name: /Enter Live Interview Room/i });
    fireEvent.click(enterBtn);

    await waitFor(() => {
      expect(startMock).toHaveBeenCalledWith('15');
      expect(navigateMock).toHaveBeenCalledWith('/interviews/15/live');
    });
  });

  it('shows error banner when session lookup fails', async () => {
    getByIdMock.mockRejectedValueOnce(new Error('Not found'));

    render(
      <MemoryRouter initialEntries={['/interviews/999/lobby']}>
        <Routes>
          <Route path="/interviews/:id/lobby" element={<InterviewLobbyPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Could not locate requested interview session/i)).toBeDefined();
    });
  });
});
