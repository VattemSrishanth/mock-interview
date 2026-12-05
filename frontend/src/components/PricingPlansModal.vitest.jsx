import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

const { useWalletMock, validateReferralMock, createOrderMock } = vi.hoisted(() => ({
  useWalletMock: vi.fn(),
  validateReferralMock: vi.fn(),
  createOrderMock: vi.fn(),
}));

vi.mock('../context/WalletContext', () => ({
  useWallet: useWalletMock,
}));

vi.mock('../api/billing', () => ({
  billingApi: {
    validateReferral: validateReferralMock,
    createOrder: createOrderMock,
  },
}));

import PricingPlansModal from './PricingPlansModal';

describe('PricingPlansModal', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('returns null when closed', () => {
    useWalletMock.mockReturnValue({
      isPricingModalOpen: false,
      closePricingModal: vi.fn(),
      plans: [],
      wallet: null,
      highlightedTier: 'STARTER_PACK_149',
      startUpiCheckout: vi.fn(),
    });

    const { container } = render(<PricingPlansModal />);
    expect(container.innerHTML).toBe('');
  });

  it('validates referral code, initiates UPI checkout on plan purchase, and closes on Escape', async () => {
    const closePricingModal = vi.fn();
    const startUpiCheckout = vi.fn();
    useWalletMock.mockReturnValue({
      isPricingModalOpen: true,
      closePricingModal,
      plans: [],
      wallet: { totalAvailableInterviews: 2 },
      highlightedTier: 'STARTER_PACK_149',
      startUpiCheckout,
    });
    validateReferralMock.mockResolvedValueOnce({ valid: true, message: 'Referral applied!' });
    createOrderMock.mockResolvedValueOnce({ orderId: 'ORD_101', finalAmountPaise: 12900 });

    render(<PricingPlansModal />);

    expect(screen.getByText('2 Credits')).toBeDefined();
    fireEvent.change(screen.getByPlaceholderText('e.g. ALEX-4821'), { target: { value: 'vattem-10' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

    await waitFor(() => {
      expect(screen.getByText('Referral applied!')).toBeDefined();
    });

    const payButtons = screen.getAllByRole('button', { name: /Pay/i });
    fireEvent.click(payButtons[0]);

    await waitFor(() => {
      expect(createOrderMock).toHaveBeenCalledTimes(1);
      expect(startUpiCheckout).toHaveBeenCalledWith({ orderId: 'ORD_101', finalAmountPaise: 12900 });
    });

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(closePricingModal).toHaveBeenCalledTimes(1);
  });
});
