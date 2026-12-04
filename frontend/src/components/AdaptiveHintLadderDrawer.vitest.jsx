import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import AdaptiveHintLadderDrawer from './AdaptiveHintLadderDrawer';

describe('AdaptiveHintLadderDrawer Component', () => {
  afterEach(() => {
    cleanup();
  });

  it('renders nothing when closed', () => {
    const { container } = render(
      <AdaptiveHintLadderDrawer isOpen={false} onClose={() => {}} />
    );
    expect(container.firstChild).toBeNull();
  });

  it('renders tiers sequentially and invokes onUnlockHint for next tier only', () => {
    const onUnlockHint = vi.fn();
    render(
      <AdaptiveHintLadderDrawer
        isOpen={true}
        onClose={() => {}}
        unlockedLevel={1}
        totalPenalty={5}
        hints={{ level1: { hintText: 'Track seen elements in a Set.' } }}
        onUnlockHint={onUnlockHint}
      />
    );

    expect(screen.getByRole('dialog', { name: /Adaptive AI Hint Ladder/i })).toBeDefined();
    expect(screen.getByText('-5 pts')).toBeDefined();
    expect(screen.getByText('Track seen elements in a Set.')).toBeDefined();

    const unlockButtons = screen.getAllByRole('button', { name: /Unlock/i });
    expect(unlockButtons.length).toBe(2);
    expect(unlockButtons[0].disabled).toBe(false);
    expect(unlockButtons[1].disabled).toBe(true);

    fireEvent.click(unlockButtons[0]);
    expect(onUnlockHint).toHaveBeenCalledWith(2);
  });

  it('calls onClose when clicking the close button', () => {
    const onClose = vi.fn();
    render(<AdaptiveHintLadderDrawer isOpen={true} onClose={onClose} />);
    fireEvent.click(screen.getByRole('button', { name: /Close Hint Ladder/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
