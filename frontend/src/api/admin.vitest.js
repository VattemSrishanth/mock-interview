import { describe, it, expect, vi, afterEach } from 'vitest';

const { getMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
}));

vi.mock('./client', () => ({
  default: { get: getMock },
}));

import { adminApi } from './admin';

describe('adminApi', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('fetches admin platform stats, users, and interview records', async () => {
    getMock
      .mockResolvedValueOnce({ data: { totalUsers: 120 } })
      .mockResolvedValueOnce({ data: [{ id: 1, email: 'u@test.com' }] })
      .mockResolvedValueOnce({ data: [{ id: 9, jobRole: 'SDE' }] });

    const stats = await adminApi.getStats();
    const users = await adminApi.getUsers();
    const interviews = await adminApi.getInterviews();

    expect(stats).toEqual({ totalUsers: 120 });
    expect(users).toHaveLength(1);
    expect(interviews).toHaveLength(1);
    expect(getMock).toHaveBeenNthCalledWith(1, '/admin/stats');
    expect(getMock).toHaveBeenNthCalledWith(2, '/admin/users');
    expect(getMock).toHaveBeenNthCalledWith(3, '/admin/interviews');
  });
});
