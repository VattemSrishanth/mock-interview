import { describe, it, expect, vi, afterEach } from 'vitest';

const { getMock, postMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
}));

vi.mock('./client.js', () => ({
  default: { get: getMock, post: postMock },
}));

import { recruiterApi } from './recruiter';

describe('recruiterApi', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('fetches applications, advances pipeline stages, and manages shortlists & invites', async () => {
    getMock.mockResolvedValue({ data: { items: [] } });
    postMock.mockResolvedValue({ data: { ok: true } });

    await recruiterApi.getApplications({ stage: 'APPLIED' });
    await recruiterApi.getApplicationDetail('APP-9');
    await recruiterApi.advanceStage('APP-9', 'TECHNICAL_ROUND');
    await recruiterApi.createShortlist({ title: 'SDE Shortlist' });
    await recruiterApi.createCampusInvite({ college: 'AU' });
    await recruiterApi.validateCampusInvite('INV-123');

    expect(getMock).toHaveBeenNthCalledWith(1, '/v1/recruiter/applications', {
      params: { stage: 'APPLIED' },
    });
    expect(getMock).toHaveBeenNthCalledWith(2, '/v1/recruiter/applications/APP-9');
    expect(postMock).toHaveBeenNthCalledWith(1, '/v1/recruiter/applications/APP-9/advance', {
      nextStage: 'TECHNICAL_ROUND',
    });
    expect(postMock).toHaveBeenNthCalledWith(2, '/v1/recruiter/shortlists', {
      title: 'SDE Shortlist',
    });
    expect(postMock).toHaveBeenNthCalledWith(3, '/v1/recruiter/campus-invites', {
      college: 'AU',
    });
    expect(getMock).toHaveBeenNthCalledWith(3, '/v1/recruiter/campus-invites/INV-123');
  });
});
