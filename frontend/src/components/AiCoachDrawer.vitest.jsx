import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

const { getStatusMock, chatMock } = vi.hoisted(() => ({
  getStatusMock: vi.fn(),
  chatMock: vi.fn(),
}));

vi.mock('../api/coach', () => ({
  coachApi: {
    getStatus: getStatusMock,
    chat: chatMock,
  },
}));

import AiCoachDrawer from './AiCoachDrawer';

describe('AiCoachDrawer', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('returns null when closed', () => {
    const { container } = render(<AiCoachDrawer isOpen={false} onClose={() => {}} />);
    expect(container.innerHTML).toBe('');
  });

  it('loads coach provider status, sends quick prompts, renders suggestions, and dismisses on Escape', async () => {
    Element.prototype.scrollIntoView = vi.fn();
    getStatusMock.mockResolvedValueOnce({ activeProvider: 'Gemini 2.5 Pro' });
    chatMock.mockResolvedValueOnce({
      reply: 'Lead with impact and scale metrics.',
      suggestedActions: ['Practice STAR story'],
    });

    const onClose = vi.fn();
    render(<AiCoachDrawer isOpen onClose={onClose} />);

    await waitFor(() => {
      expect(screen.getByText('Gemini 2.5 Pro')).toBeDefined();
    });

    fireEvent.click(screen.getByText(/Tell me about yourself/i));

    await waitFor(() => {
      expect(screen.getByText('Lead with impact and scale metrics.')).toBeDefined();
      expect(screen.getByText('Practice STAR story')).toBeDefined();
    });

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
