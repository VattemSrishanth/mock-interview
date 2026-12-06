import { describe, it, expect, vi, afterEach } from 'vitest';

const { getMock, postMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
}));

vi.mock('./client.js', () => ({
  default: { get: getMock, post: postMock },
}));

import { proctoringApi } from './proctoring';

describe('proctoringApi', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('posts proctoring telemetry and retrieves audit report by session token', async () => {
    postMock.mockResolvedValueOnce({ data: { recorded: true } });
    getMock.mockResolvedValueOnce({ data: { integrityScore: 98 } });

    const telemetryRes = await proctoringApi.sendTelemetry({ tabSwitches: 0 });
    const auditRes = await proctoringApi.getAuditReport('sess-xyz');

    expect(telemetryRes).toEqual({ recorded: true });
    expect(auditRes).toEqual({ integrityScore: 98 });
    expect(postMock).toHaveBeenCalledWith('/v1/proctoring/telemetry', { tabSwitches: 0 });
    expect(getMock).toHaveBeenCalledWith('/v1/proctoring/audit-report/sess-xyz');
  });
});
