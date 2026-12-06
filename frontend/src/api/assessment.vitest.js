import { describe, it, expect, vi, afterEach } from 'vitest';

const { getMock, postMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
}));

vi.mock('./client', () => ({
  default: { get: getMock, post: postMock },
}));

import { assessmentApi } from './assessment';

describe('assessmentApi', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('manages multi-round pipelines, adaptive hints, offers, and daily workouts', async () => {
    getMock.mockResolvedValue({ data: { ok: true } });
    postMock.mockResolvedValue({ data: { pipelineId: 'PIPE-1' } });

    await assessmentApi.startPipeline('Srishanth', 'Atlassian', 'SDE-1');
    await assessmentApi.getPipeline('PIPE-1');
    await assessmentApi.submitRound('PIPE-1', { score: 88, passed: true });
    await assessmentApi.requestHint({ questionId: 3, level: 1 });
    await assessmentApi.generateOffer('PIPE-1');
    await assessmentApi.getDailyWorkout();
    await assessmentApi.validateWorkout(1);

    expect(postMock).toHaveBeenNthCalledWith(1, '/assessment/pipeline/start', {
      candidateName: 'Srishanth',
      targetCompany: 'Atlassian',
      roleTitle: 'SDE-1',
    });
    expect(getMock).toHaveBeenNthCalledWith(1, '/assessment/pipeline/PIPE-1');
    expect(postMock).toHaveBeenNthCalledWith(2, '/assessment/pipeline/PIPE-1/submit-round', {
      score: 88,
      passed: true,
    });
    expect(postMock).toHaveBeenNthCalledWith(3, '/assessment/hints/request', {
      questionId: 3,
      level: 1,
    });
    expect(getMock).toHaveBeenNthCalledWith(2, '/assessment/pipeline/PIPE-1/offer');
    expect(getMock).toHaveBeenNthCalledWith(3, '/assessment/workout/today');
    expect(postMock).toHaveBeenNthCalledWith(4, '/assessment/workout/validate', {
      selectedOption: 1,
    });
  });
});
