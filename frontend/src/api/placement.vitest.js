import { describe, it, expect, vi, afterEach } from 'vitest';

const { getMock, postMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
}));

vi.mock('./client', () => ({
  default: { get: getMock, post: postMock },
}));

import { placementApi } from './placement';

describe('placementApi', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('fetches filtered or unfiltered placement companies and company details by slug', async () => {
    getMock.mockResolvedValue({ data: [] });

    await placementApi.getCompanies();
    await placementApi.getCompanies('TIER_1_PRODUCT');
    await placementApi.getCompanyBySlug('google');

    expect(getMock).toHaveBeenNthCalledWith(1, '/placement/companies', { params: {} });
    expect(getMock).toHaveBeenNthCalledWith(2, '/placement/companies', {
      params: { tier: 'TIER_1_PRODUCT' },
    });
    expect(getMock).toHaveBeenNthCalledWith(3, '/placement/companies/google');
  });

  it('submits STAR evaluations and resume alignment with default targetCompany', async () => {
    postMock.mockResolvedValue({ data: { score: 90 } });

    await placementApi.evaluateStar('Tell me about a challenge', 'Situation Task Action Result');
    await placementApi.alignResume('Java Spring React', 'Full Stack Developer');

    expect(postMock).toHaveBeenNthCalledWith(1, '/placement/star-evaluate', {
      question: 'Tell me about a challenge',
      answer: 'Situation Task Action Result',
    });
    expect(postMock).toHaveBeenNthCalledWith(2, '/placement/resume-align', {
      resumeText: 'Java Spring React',
      targetRole: 'Full Stack Developer',
      targetCompany: 'General',
    });
  });
});
