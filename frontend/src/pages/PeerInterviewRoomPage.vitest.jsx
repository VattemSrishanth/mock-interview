import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';

const { listActiveRoomsMock, createRoomMock } = vi.hoisted(() => ({
  listActiveRoomsMock: vi.fn(),
  createRoomMock: vi.fn(),
}));

vi.mock('../context/AuthContext', () => ({
  useAuth: () => ({ user: { id: 1, name: 'Srishanth' } }),
}));

vi.mock('../api/peerMock', () => ({
  default: {
    listActiveRooms: listActiveRoomsMock,
    createRoom: createRoomMock,
    joinRoom: vi.fn(),
    updateCode: vi.fn(),
    submitRubric: vi.fn(),
  },
}));

import PeerInterviewRoomPage from './PeerInterviewRoomPage';

describe('PeerInterviewRoomPage', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('falls back gracefully to sample active peer rooms when offline', async () => {
    listActiveRoomsMock.mockRejectedValueOnce(new Error('Offline'));

    render(<PeerInterviewRoomPage />);

    await waitFor(() => {
      expect(screen.getByText('DEV89X')).toBeDefined();
      expect(screen.getByText('REACT4')).toBeDefined();
    });
  });
});
