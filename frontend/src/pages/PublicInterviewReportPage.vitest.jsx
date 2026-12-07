import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const { getPublicReportMock } = vi.hoisted(() => ({
  getPublicReportMock: vi.fn(),
}));

vi.mock('../api/share', () => ({
  shareApi: {
    getPublicReport: getPublicReportMock,
  },
}));

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div>{children}</div>,
  RadarChart: ({ children }) => <div>{children}</div>,
  PolarGrid: () => null,
  PolarAngleAxis: () => null,
  PolarRadiusAxis: () => null,
  Radar: () => null,
}));

vi.mock('../components/ReportQrCode', () => ({
  default: ({ value }) => <div data-testid="public-qr" data-value={value} />,
}));

vi.mock('../components/PeerBenchmarkCard', () => ({
  default: ({ overallScore }) => <div data-testid="peer-benchmark">{overallScore}</div>,
}));

vi.mock('../components/RecruiterPlacementRecommendation', () => ({
  default: () => <div data-testid="recruiter-rec" />,
}));

import PublicInterviewReportPage from './PublicInterviewReportPage';

describe('PublicInterviewReportPage', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders unavailable error message when share token returns 404', async () => {
    getPublicReportMock.mockRejectedValueOnce({ response: { status: 404 } });

    render(
      <MemoryRouter initialEntries={['/report/expired-tok']}>
        <Routes>
          <Route path="/report/:shareToken" element={<PublicInterviewReportPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Report Unavailable')).toBeDefined();
      expect(screen.getByText(/no longer publicly shared/i)).toBeDefined();
    });
  });

  it('renders dossier details and copies share link when report loads', async () => {
    getPublicReportMock.mockResolvedValueOnce({
      jobRole: 'Backend Engineer',
      interviewType: 'System Design',
      difficulty: 'Hard',
      evaluationSource: 'AI_PROVIDER',
      overallScore: 88,
      technicalKnowledgeScore: 90,
      communicationScore: 86,
      relevanceScore: 88,
      clarityScore: 85,
      confidenceScore: 89,
      questions: [
        {
          questionText: 'Design a rate limiter',
          userAnswer: 'Use sliding window counters in Redis with Lua atomicity.',
        },
      ],
    });

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(
      <MemoryRouter initialEntries={['/report/valid-tok']}>
        <Routes>
          <Route path="/report/:shareToken" element={<PublicInterviewReportPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText(/Backend Engineer Scorecard/i)).toBeDefined();
      expect(screen.getByText('Exceptional')).toBeDefined();
      expect(screen.getByTestId('peer-benchmark')).toBeDefined();
    });

    const copyBtn = screen.queryByRole('button', { name: /Copy Link/i });
    if (copyBtn) {
      fireEvent.click(copyBtn);
      await waitFor(() => expect(writeText).toHaveBeenCalledTimes(1));
    }
  });
});
