import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import PeerMockInterviewRoomModal from './PeerMockInterviewRoomModal';

describe('PeerMockInterviewRoomModal', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  const room = {
    roomCode: 'PEER-9042',
    targetRole: 'SDE-2 Backend',
    difficultyLevel: 'Hard',
    status: 'READY',
    hostUserId: 1001,
    hostUserName: 'Srishanth',
    peerUserName: 'Riya',
    sharedCodeSnapshot: 'function solve() {}',
  };

  it('renders room details, switches to rubric tab, submits evaluation, and closes on Escape', async () => {
    const onClose = vi.fn();
    const onSubmitRubric = vi.fn().mockResolvedValue(undefined);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(
      <PeerMockInterviewRoomModal
        isOpen
        onClose={onClose}
        room={room}
        currentUser={{ id: 1001, username: 'Srishanth' }}
        onSubmitRubric={onSubmitRubric}
      />
    );

    expect(screen.getByText('PEER-9042')).toBeDefined();
    expect(screen.getByText('SDE-2 Backend')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /Rubric/i }));
    fireEvent.click(screen.getByRole('button', { name: /Submit Evaluation/i }));

    await waitFor(() => {
      expect(onSubmitRubric).toHaveBeenCalledTimes(1);
    });

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
