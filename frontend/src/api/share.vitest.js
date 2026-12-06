import { describe, it, expect, vi, afterEach } from 'vitest';

const { authGetMock, authPostMock, publicGetMock } = vi.hoisted(() => ({
  authGetMock: vi.fn(),
  authPostMock: vi.fn(),
  publicGetMock: vi.fn(),
}));

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => ({ get: publicGetMock })),
  },
}));

vi.mock('./client.js', () => ({
  default: { get: authGetMock, post: authPostMock },
}));

import { shareApi } from './share';

describe('shareApi', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('fetches public reports via unauthenticated axios instance and share toggles via auth client', async () => {
    publicGetMock.mockResolvedValueOnce({ data: { overallScore: 90 } });
    authGetMock.mockResolvedValueOnce({ data: { isPubliclyShared: true } });
    authPostMock.mockResolvedValueOnce({ data: { isPubliclyShared: false } });

    const pub = await shareApi.getPublicReport('tok-public');
    const status = await shareApi.getShareStatus(12);
    const toggled = await shareApi.toggleShare(12);

    expect(pub).toEqual({ overallScore: 90 });
    expect(status).toEqual({ isPubliclyShared: true });
    expect(toggled).toEqual({ isPubliclyShared: false });
    expect(publicGetMock).toHaveBeenCalledWith('/interviews/public/tok-public');
    expect(authGetMock).toHaveBeenCalledWith('/interviews/12/share');
    expect(authPostMock).toHaveBeenCalledWith('/interviews/12/share');
  });
});
