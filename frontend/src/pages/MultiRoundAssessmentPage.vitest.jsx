import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

const { startPipelineMock, submitRoundMock, requestHintMock } = vi.hoisted(() => ({
  startPipelineMock: vi.fn(),
  submitRoundMock: vi.fn(),
  requestHintMock: vi.fn(),
}));

vi.mock('../api/assessment', () => ({
  default: {
    startPipeline: startPipelineMock,
    submitRound: submitRoundMock,
    requestHint: requestHintMock,
    generateOffer: vi.fn(),
  },
}));

import MultiRoundAssessmentPage from './MultiRoundAssessmentPage';

describe('MultiRoundAssessmentPage', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('initializes target company pipeline and switches company tracks cleanly', async () => {
    startPipelineMock.mockResolvedValue({ pipelineId: 'PIPE-99', status: 'IN_PROGRESS' });

    render(<MultiRoundAssessmentPage />);

    await waitFor(() => {
      expect(startPipelineMock).toHaveBeenCalledTimes(1);
    });

    expect(screen.getByText(/Round 1: Two Sum/i)).toBeDefined();
    fireEvent.change(screen.getAllByRole('combobox')[0], { target: { value: 'Amazon' } });

    await waitFor(() => {
      expect(startPipelineMock).toHaveBeenCalledTimes(2);
    });
  });
});
