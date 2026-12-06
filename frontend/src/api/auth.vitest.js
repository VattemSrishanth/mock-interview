import { describe, it, expect, vi, afterEach } from 'vitest';

const { getMock, postMock, putMock, deleteMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
  putMock: vi.fn(),
  deleteMock: vi.fn(),
}));

vi.mock('./client', () => ({
  default: { get: getMock, post: postMock, put: putMock, delete: deleteMock },
}));

import { authApi } from './auth';

describe('authApi', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('normalizes email when checking availability and scopes inbox params cleanly', async () => {
    getMock.mockResolvedValue({ data: { available: true } });

    await authApi.checkEmailAvailability('  User@Example.COM ');
    await authApi.getInbox();
    await authApi.getInbox('student@test.com');

    expect(getMock).toHaveBeenNthCalledWith(1, '/auth/check-email', {
      params: { email: 'user@example.com' },
    });
    expect(getMock).toHaveBeenNthCalledWith(2, '/auth/inbox', { params: {} });
    expect(getMock).toHaveBeenNthCalledWith(3, '/auth/inbox', {
      params: { email: 'student@test.com' },
    });
  });

  it('calls auth login, register, profile update, and inbox clear endpoints', async () => {
    postMock.mockResolvedValue({ data: { token: 'jwt' } });
    putMock.mockResolvedValue({ data: { name: 'Vattem' } });
    deleteMock.mockResolvedValue({ data: { cleared: true } });

    await authApi.login({ email: 'a@b.com', password: 'pw' });
    await authApi.register({ email: 'a@b.com', name: 'A' });
    await authApi.updateProfile({ targetRole: 'SDE' });
    await authApi.clearInbox();

    expect(postMock).toHaveBeenNthCalledWith(1, '/auth/login', { email: 'a@b.com', password: 'pw' });
    expect(postMock).toHaveBeenNthCalledWith(2, '/auth/register', { email: 'a@b.com', name: 'A' });
    expect(putMock).toHaveBeenCalledWith('/users/profile', { targetRole: 'SDE' });
    expect(deleteMock).toHaveBeenCalledWith('/auth/inbox');
  });
});
