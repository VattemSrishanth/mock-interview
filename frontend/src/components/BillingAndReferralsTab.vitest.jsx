import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

const { useWalletMock, getTransactionsMock, getReferralStatsMock } = vi.hoisted(() => ({
  useWalletMock: vi.fn(),
  getTransactionsMock: vi.fn(),
  getReferralStatsMock: vi.fn(),
}));

vi.mock('../context/WalletContext', () => ({
  useWallet: useWalletMock,
}));

vi.mock('../api/billing', () => ({
  billingApi: {
    getTransactions: getTransactionsMock,
    getReferralStats: getReferralStatsMock,
  },
}));

import BillingAndReferralsTab from './BillingAndReferralsTab';

describe('BillingAndReferralsTab', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders wallet balance, copies referral code, and opens pricing modal on recharge click', async () => {
    const openPricingModal = vi.fn();
    const refreshWallet = vi.fn();
    useWalletMock.mockReturnValue({
      wallet: {
        totalAvailableInterviews: 4,
        creditsBalance: 3,
        freeInterviewsRemaining: 1,
        totalInterviewsCompleted: 6,
        referralCode: 'SRI-2026',
      },
      openPricingModal,
      refreshWallet,
    });
    getTransactionsMock.mockResolvedValueOnce([]);
    getReferralStatsMock.mockResolvedValueOnce({
      referralCode: 'SRI-2026',
      successfulConversionsCount: 2,
      bonusCreditsEarned: 2,
    });

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<BillingAndReferralsTab />);

    await waitFor(() => {
      expect(screen.getByText('SRI-2026')).toBeDefined();
      expect(screen.getByText('No UPI transactions recorded yet')).toBeDefined();
    });

    expect(refreshWallet).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole('button', { name: /Copy Code/i }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('SRI-2026');
      expect(screen.getByText('Copied')).toBeDefined();
    });

    fireEvent.click(screen.getByRole('button', { name: /Recharge Credits via UPI/i }));
    expect(openPricingModal).toHaveBeenCalledWith('STARTER_PACK_149');
  });
});
