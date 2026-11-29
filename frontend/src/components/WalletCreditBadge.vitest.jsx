import React from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, fireEvent } from '@testing-library/react';
import WalletCreditBadge from './WalletCreditBadge';

const { useWallet } = vi.hoisted(() => ({ useWallet: vi.fn() }));
vi.mock('../context/WalletContext', () => ({ useWallet }));

afterEach(() => cleanup());

describe('WalletCreditBadge Component', () => {
  it('renders accessible aria-label and triggers pricing modal on click', () => {
    const openPricingModal = vi.fn();
    useWallet.mockReturnValue({
      wallet: { freeInterviewsRemaining: 1, creditsBalance: 4 },
      totalCredits: 5,
      openPricingModal,
    });

    render(<WalletCreditBadge />);
    const badgeBtn = screen.getByRole('button', { name: /5 Interview Credits available/i });
    expect(badgeBtn).toBeDefined();
    expect(screen.getByText('1 Free')).toBeDefined();

    fireEvent.click(badgeBtn);
    expect(openPricingModal).toHaveBeenCalledWith('STARTER_PACK_149');
  });

  it('displays Top-up call to action when totalCredits is zero', () => {
    useWallet.mockReturnValue({
      wallet: { freeInterviewsRemaining: 0, creditsBalance: 0 },
      totalCredits: 0,
      openPricingModal: vi.fn(),
    });

    render(<WalletCreditBadge />);
    expect(screen.getByText(/Top-up to practice/i)).toBeDefined();
  });
});
