import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';

const { exportJsonMock, exportMarkdownMock } = vi.hoisted(() => ({
  exportJsonMock: vi.fn(),
  exportMarkdownMock: vi.fn(),
}));

vi.mock('../utils/reportExportUtils', () => ({
  exportInterviewReportJson: exportJsonMock,
  exportInterviewReportMarkdown: exportMarkdownMock,
}));

import ScorecardQuickPreviewModal from './ScorecardQuickPreviewModal';

describe('ScorecardQuickPreviewModal', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  const interview = {
    id: 14,
    jobRole: 'Backend Engineer',
    overallScore: 84,
    difficulty: 'Hard',
    interviewType: 'System Design',
    completedAt: '2026-12-04T10:00:00Z',
    summaryFeedback: 'Strong database partitioning trade-offs.',
  };

  it('renders nothing when closed or missing interview', () => {
    const { container } = render(
      <MemoryRouter>
        <ScorecardQuickPreviewModal isOpen={false} onClose={() => {}} interview={interview} />
      </MemoryRouter>
    );
    expect(container.innerHTML).toBe('');
  });

  it('displays scorecard metadata, exports JSON/Markdown, and dismisses on Escape', () => {
    const onClose = vi.fn();
    render(
      <MemoryRouter>
        <ScorecardQuickPreviewModal isOpen onClose={onClose} interview={interview} />
      </MemoryRouter>
    );

    expect(screen.getByRole('dialog')).toBeDefined();
    expect(screen.getByText(/IV-000014/)).toBeDefined();
    expect(screen.getByText('84%')).toBeDefined();
    expect(screen.getByText('Backend Engineer')).toBeDefined();
    expect(screen.getByText('Strong database partitioning trade-offs.')).toBeDefined();
    expect(screen.getByRole('link', { name: /Open Full Dossier/i }).getAttribute('href')).toBe('/interviews/14/result');

    fireEvent.click(screen.getByRole('button', { name: /JSON/i }));
    fireEvent.click(screen.getByRole('button', { name: /Markdown/i }));
    expect(exportJsonMock).toHaveBeenCalledWith(interview);
    expect(exportMarkdownMock).toHaveBeenCalledWith(interview);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
