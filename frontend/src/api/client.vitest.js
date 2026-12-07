import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const { reqUseMock, resUseMock, instanceObj } = vi.hoisted(() => {
  const reqUseMock = vi.fn();
  const resUseMock = vi.fn();
  const instanceObj = {
    interceptors: {
      request: { use: reqUseMock },
      response: { use: resUseMock },
    },
  };
  return { reqUseMock, resUseMock, instanceObj };
});

vi.mock('axios', () => ({
  default: {
    create: vi.fn(() => instanceObj),
  },
}));

import './client';

describe('api client interceptors', () => {
  const originalLocation = window.location;

  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    localStorage.clear();
    Object.defineProperty(window, 'location', { value: originalLocation, configurable: true });
  });

  it('attaches Bearer token from localStorage on outgoing requests', () => {
    const requestFulfilled = reqUseMock.mock.calls[0][0];
    localStorage.setItem('token', 'jwt-123');

    const cfg = requestFulfilled({ headers: {} });
    expect(cfg.headers.Authorization).toBe('Bearer jwt-123');

    localStorage.removeItem('token');
    const guestCfg = requestFulfilled({ headers: {} });
    expect(guestCfg.headers.Authorization).toBeUndefined();
  });

  it('clears session and redirects to /login on 401 outside auth pages', async () => {
    const responseRejected = resUseMock.mock.calls[0][1];
    localStorage.setItem('token', 'stale-token');
    localStorage.setItem('user', '{"id":1}');

    Object.defineProperty(window, 'location', {
      value: { pathname: '/dashboard', href: '/dashboard' },
      configurable: true,
    });

    await expect(responseRejected({ response: { status: 401 } })).rejects.toBeDefined();
    expect(localStorage.getItem('token')).toBeNull();
    expect(localStorage.getItem('user')).toBeNull();
    expect(window.location.href).toBe('/login');
  });
});
