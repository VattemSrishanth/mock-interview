import { describe, it, expect, vi, afterEach } from 'vitest';

const { getMock, postMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
}));

vi.mock('./client', () => ({
  default: { get: getMock, post: postMock },
}));

import { coachApi } from './coach';

describe('coachApi', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('calls AI coach chat, status, and API key configuration endpoints', async () => {
    getMock.mockResolvedValueOnce({ data: { activeProvider: 'Gemini' } });
    postMock.mockResolvedValue({ data: { reply: 'Focus on trade-offs' } });

    const status = await coachApi.getStatus();
    const reply = await coachApi.chat('How to prep System Design?');
    await coachApi.configureKey('GEMINI', 'test-key');

    expect(status).toEqual({ activeProvider: 'Gemini' });
    expect(reply).toEqual({ reply: 'Focus on trade-offs' });
    expect(getMock).toHaveBeenCalledWith('/ai/status');
    expect(postMock).toHaveBeenNthCalledWith(1, '/ai/coach', { message: 'How to prep System Design?' });
    expect(postMock).toHaveBeenNthCalledWith(2, '/ai/configure-key', {
      provider: 'GEMINI',
      apiKey: 'test-key',
    });
  });
});
