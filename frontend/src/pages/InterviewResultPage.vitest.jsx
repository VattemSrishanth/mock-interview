import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const { getResultMock, navigateMock } = vi.hoisted(() => ({
  getResultMock: vi.fn(),
  navigateMock: vi.fn(),
}));

vi.mock('../api/interview', () => ({
  interviewApi: { getResult: getResultMock },
}));

vi.mock('recharts', () => ({
  ResponsiveContainer: ({ children }) => <div>{children}</div>,
  RadarChart: ({ children }) => <div>{children}</div>,
  PolarGrid: () => null,
  PolarAngleAxis: () => null,
  PolarRadiusAxis: () => null,
  Radar: () => null,
}));

vi.mock('../components/ShareInterviewModal', () => ({ default: () => null }));
vi.mock('../components/PlacementCompetencyMatrix', () => ({ default: () => <div data-testid="comp-matrix" /> }));
vi.mock('../components/PeerBenchmarkCard', () => ({ default: () => <div data-testid="peer-card" /> }));
vi.mock('../components/RecruiterPlacementRecommendation', () => ({ default: () => <div data-testid="rec-card" /> }));
vi.mock('../components/AudioAnswerPlaybackCard', () => ({ default: () => <div data-testid="audio-card" /> }));
vi.mock('../components/ModelAnswerComparisonModal', () => ({ default: () => null }));
vi.mock('../components/StarEvaluationCard', () => ({ default: () => null }));

vi.mock('react-router-dom', async () => {
  const actual = await vi.importActual('react-router-dom');
  return {
    ...actual,
    useNavigate: () => navigateMock,
  };
});

import InterviewResultPage from './InterviewResultPage';

describe('InterviewResultPage', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders provider-scored result dossier and readiness tier badge', async () => {
    getResultMock.mockResolvedValueOnce({
      id: 22,
      jobRole: 'System Architect',
      interviewType: 'System Design',
      difficulty: 'Hard',
      evaluationSource: 'AI_PROVIDER',
      overallScore: 89,
      technicalKnowledgeScore: 91,
      communicationScore: 87,
      relevanceScore: 90,
      clarityScore: 88,
      confidenceScore: 89,
      questions: [{ id: 1, questionText: 'Design Kafka broker partitioning', userAnswer: 'Use consumer groups.' }],
    });

    render(
      <MemoryRouter initialEntries={['/interviews/22/result']}>
        <Routes>
          <Route path="/interviews/:id/result" element={<InterviewResultPage onOpenCoach={() => {}} />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getAllByText(/System Architect/i).length).toBeGreaterThanOrEqual(1);
      expect(screen.getByText('Senior Placement Ready')).toBeDefined();
    });
  });

  it('renders unavailable error view when report fetch fails', async () => {
    getResultMock.mockRejectedValueOnce(new Error('500'));

    render(
      <MemoryRouter initialEntries={['/interviews/99/result']}>
        <Routes>
          <Route path="/interviews/:id/result" element={<InterviewResultPage onOpenCoach={() => {}} />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Report unavailable')).toBeDefined();
    });
  });
});
