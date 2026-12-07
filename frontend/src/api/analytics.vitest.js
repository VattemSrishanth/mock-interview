import { describe, it, expect, vi, afterEach } from 'vitest';

const { getMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
}));

vi.mock('./client', () => ({
  default: { get: getMock },
}));

import { analyticsApi } from './analytics';

describe('analyticsApi', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('retrieves performance analytics summary from /analytics', async () => {
    getMock.mockResolvedValueOnce({ data: { averageScore: 86, completedInterviews: 5 } });

    const data = await analyticsApi.getAnalytics();

    expect(data).toEqual({ averageScore: 86, completedInterviews: 5 });
    expect(getMock).toHaveBeenCalledWith('/analytics');
  });
});
