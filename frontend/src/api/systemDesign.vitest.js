import { describe, it, expect, vi, afterEach } from 'vitest';

const { getMock, postMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
}));

vi.mock('./client.js', () => ({
  default: { get: getMock, post: postMock },
}));

import { systemDesignApi } from './systemDesign';

describe('systemDesignApi', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('calls capacity calculator, blueprint evaluator, and templates endpoints', async () => {
    getMock.mockResolvedValueOnce({ data: [{ id: 'tinyurl' }] });
    postMock.mockResolvedValue({ data: { score: 89 } });

    await systemDesignApi.calculateCapacity({ dau: 100000 });
    await systemDesignApi.evaluateBlueprint({ nodes: [], edges: [] });
    const templates = await systemDesignApi.getTemplates();

    expect(templates).toEqual([{ id: 'tinyurl' }]);
    expect(postMock).toHaveBeenNthCalledWith(1, '/v1/system-design/calculate-capacity', { dau: 100000 });
    expect(postMock).toHaveBeenNthCalledWith(2, '/v1/system-design/evaluate-blueprint', { nodes: [], edges: [] });
    expect(getMock).toHaveBeenCalledWith('/v1/system-design/templates');
  });
});
