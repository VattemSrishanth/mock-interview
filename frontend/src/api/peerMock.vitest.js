import { describe, it, expect, vi, afterEach } from 'vitest';

const { getMock, postMock, putMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
  putMock: vi.fn(),
}));

vi.mock('./client.js', () => ({
  default: { get: getMock, post: postMock, put: putMock },
}));

import { peerMockApi } from './peerMock';

describe('peerMockApi', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('orchestrates peer room creation, code sync, rubric submission, signaling, and voice analysis', async () => {
    getMock.mockResolvedValue({ data: { roomCode: 'RM-1' } });
    postMock.mockResolvedValue({ data: { ok: true } });
    putMock.mockResolvedValue({ data: { saved: true } });

    await peerMockApi.createRoom('Backend', 'HARD');
    await peerMockApi.joinRoom('RM-1', 'Riya');
    await peerMockApi.getRoom('RM-1');
    await peerMockApi.updateCode('RM-1', 'const x = 1;');
    await peerMockApi.submitRubric('RM-1', { problemSolvingScore: 9 });
    await peerMockApi.sendSignal('RM-1', { type: 'offer' });
    await peerMockApi.pollSignals('RM-1', 'user-2');
    await peerMockApi.listActiveRooms();
    await peerMockApi.analyzeVoiceAnalytics({ wpm: 140 });

    expect(postMock).toHaveBeenNthCalledWith(1, '/v1/peer-rooms/create', {
      targetRole: 'Backend',
      difficultyLevel: 'HARD',
    });
    expect(postMock).toHaveBeenNthCalledWith(2, '/v1/peer-rooms/join', {
      roomCode: 'RM-1',
      participantName: 'Riya',
    });
    expect(getMock).toHaveBeenNthCalledWith(1, '/v1/peer-rooms/RM-1');
    expect(putMock).toHaveBeenCalledWith('/v1/peer-rooms/RM-1/code', { code: 'const x = 1;' });
    expect(postMock).toHaveBeenNthCalledWith(3, '/v1/peer-rooms/RM-1/rubric', { problemSolvingScore: 9 });
    expect(postMock).toHaveBeenNthCalledWith(4, '/v1/peer-rooms/RM-1/signal', { type: 'offer' });
    expect(getMock).toHaveBeenNthCalledWith(2, '/v1/peer-rooms/RM-1/signals', {
      params: { recipientId: 'user-2' },
    });
    expect(getMock).toHaveBeenNthCalledWith(3, '/v1/peer-rooms/active');
    expect(postMock).toHaveBeenNthCalledWith(5, '/v1/voice-analytics/analyze', { wpm: 140 });
  });
});
