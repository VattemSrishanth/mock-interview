import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import ModelAnswerComparisonModal from './ModelAnswerComparisonModal';

describe('ModelAnswerComparisonModal', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  const sampleQuestion = {
    questionText: 'Explain idempotency in distributed payment APIs.',
    targetSkill: 'System Design',
    userAnswer: 'Use an idempotency key stored with the transaction record.',
    modelAnswer: 'Clients send a unique Idempotency-Key header stored atomically with the payment ledger state.',
    score: 86,
    feedback: {
      strengths: ['Identified unique request key'],
      suggestions: ['Mention atomic database deduplication'],
    },
  };

  it('returns null when closed or missing a question', () => {
    const { container } = render(
      <ModelAnswerComparisonModal isOpen={false} onClose={() => {}} question={sampleQuestion} questionIndex={0} />
    );
    expect(container.innerHTML).toBe('');

    const { container: noQuestionContainer } = render(
      <ModelAnswerComparisonModal isOpen onClose={() => {}} question={null} questionIndex={0} />
    );
    expect(noQuestionContainer.innerHTML).toBe('');
  });

  it('renders candidate vs model answers, score, coaching feedback, and copies sections', () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    const onClose = vi.fn();
    render(
      <ModelAnswerComparisonModal
        isOpen
        onClose={onClose}
        question={sampleQuestion}
        questionIndex={1}
      />
    );

    expect(screen.getByRole('dialog')).toBeDefined();
    expect(screen.getByText('Q2')).toBeDefined();
    expect(screen.getByText('System Design')).toBeDefined();
    expect(screen.getByText('Score: 86/100')).toBeDefined();
    expect(screen.getByText(sampleQuestion.userAnswer)).toBeDefined();
    expect(screen.getByText(sampleQuestion.modelAnswer)).toBeDefined();
    expect(screen.getByText('Identified unique request key')).toBeDefined();
    expect(screen.getByText('Mention atomic database deduplication')).toBeDefined();

    const copyButtons = screen.getAllByRole('button', { name: /Copy/i });
    fireEvent.click(copyButtons[1]);
    expect(writeText).toHaveBeenCalledWith(sampleQuestion.modelAnswer);
    expect(screen.getByText('Copied')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'Close comparison modal' }));
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it('shows empty-answer fallback when candidate did not submit a response', () => {
    render(
      <ModelAnswerComparisonModal
        isOpen
        onClose={() => {}}
        question={{ questionText: 'Explain CAP theorem.' }}
        questionIndex={0}
      />
    );

    expect(screen.getByText('No verbal or written answer was submitted for this question.')).toBeDefined();
    expect(screen.getByText('Model answer not available for this question.')).toBeDefined();
  });
});
