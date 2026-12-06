import { describe, it, expect, vi, afterEach } from 'vitest';

const { getMock, postMock, deleteMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
  deleteMock: vi.fn(),
}));

vi.mock('./client', () => ({
  default: { get: getMock, post: postMock, delete: deleteMock },
}));

import { interviewApi } from './interview';

describe('interviewApi', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('dispatches lifecycle, result, and code execution requests', async () => {
    getMock.mockResolvedValue({ data: {} });
    postMock.mockResolvedValue({ data: {} });
    deleteMock.mockResolvedValue({ data: {} });

    await interviewApi.create({ jobRole: 'SDE' });
    await interviewApi.start(7);
    await interviewApi.submitAnswer(7, { answer: 'Hash map' });
    await interviewApi.complete(7);
    await interviewApi.getResult(7);
    await interviewApi.delete(7);
    await interviewApi.executeCode({ language: 'java', code: 'class A {}' });

    expect(postMock).toHaveBeenNthCalledWith(1, '/interviews', { jobRole: 'SDE' });
    expect(postMock).toHaveBeenNthCalledWith(2, '/interviews/7/start');
    expect(postMock).toHaveBeenNthCalledWith(3, '/interviews/7/answer', { answer: 'Hash map' });
    expect(postMock).toHaveBeenNthCalledWith(4, '/interviews/7/complete');
    expect(getMock).toHaveBeenCalledWith('/interviews/7/result');
    expect(deleteMock).toHaveBeenCalledWith('/interviews/7');
    expect(postMock).toHaveBeenNthCalledWith(5, '/code/execute', {
      language: 'java',
      code: 'class A {}',
      stdin: '',
    });
  });

  it('uploads resume multipart FormData to /interviews/parse-resume', async () => {
    postMock.mockResolvedValueOnce({ data: { parsedText: 'Java' } });
    const fakeFile = new Blob(['resume'], { type: 'application/pdf' });

    const res = await interviewApi.parseResume(fakeFile);

    expect(res).toEqual({ parsedText: 'Java' });
    expect(postMock.mock.calls[0][0]).toBe('/interviews/parse-resume');
    expect(postMock.mock.calls[0][1]).toBeInstanceOf(FormData);
    expect(postMock.mock.calls[0][2]).toEqual({
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  });
});
