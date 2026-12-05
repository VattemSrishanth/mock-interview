import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

const { useAuthMock, getWalletMock, getPlansMock } = vi.hoisted(() => ({
  useAuthMock: vi.fn(),
  getWalletMock: vi.fn(),
  getPlansMock: vi.fn(),
}));

vi.mock('./AuthContext', () => ({
  useAuth: useAuthMock,
}));

vi.mock('../api/billing', () => ({
  billingApi: {
    getWallet: getWalletMock,
    getPlans: getPlansMock,
  },
}));

import { WalletProvider, useWallet } from './WalletContext';

function WalletHarness() {
  const {
    totalCredits,
    isLowBalance,
    isPricingModalOpen,
    highlightedTier,
    openPricingModal,
    closePricingModal,
    activeOrder,
    startUpiCheckout,
    handlePaymentSuccess,
  } = useWallet();

  return (
    <div>
      <span data-testid="credits">{totalCredits}</span>
      <span data-testid="low-balance">{String(isLowBalance)}</span>
      <span data-testid="modal-open">{String(isPricingModalOpen)}</span>
      <span data-testid="tier">{highlightedTier}</span>
      <span data-testid="order">{activeOrder?.orderId || 'none'}</span>
      <button onClick={() => openPricingModal('PRO_299')}>Open Pricing</button>
      <button onClick={closePricingModal}>Close Pricing</button>
      <button onClick={() => startUpiCheckout({ orderId: 'ORD_77' })}>Start Checkout</button>
      <button onClick={() => handlePaymentSuccess({ totalAvailableInterviews: 10, canStartInterview: true })}>
        Complete Payment
      </button>
    </div>
  );
}

describe('WalletContext', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('returns safe fallback values when useWallet is called outside WalletProvider', () => {
    function FallbackHarness() {
      const { totalCredits, canStartInterview } = useWallet();
      return <span data-testid="fallback">{`${totalCredits}-${canStartInterview}`}</span>;
    }

    render(<FallbackHarness />);
    expect(screen.getByTestId('fallback').textContent).toBe('1-true');
  });

  it('syncs wallet credits, identifies low balance, and orchestrates pricing & UPI flow', async () => {
    useAuthMock.mockReturnValue({ isAuthenticated: true });
    getPlansMock.mockResolvedValueOnce([{ id: 'STARTER_PACK_149' }]);
    getWalletMock.mockResolvedValueOnce({ totalAvailableInterviews: 1, canStartInterview: true });

    render(
      <WalletProvider>
        <WalletHarness />
      </WalletProvider>
    );

    await waitFor(() => {
      expect(screen.getByTestId('credits').textContent).toBe('1');
      expect(screen.getByTestId('low-balance').textContent).toBe('true');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Open Pricing' }));
    expect(screen.getByTestId('modal-open').textContent).toBe('true');
    expect(screen.getByTestId('tier').textContent).toBe('PRO_299');

    fireEvent.click(screen.getByRole('button', { name: 'Start Checkout' }));
    expect(screen.getByTestId('modal-open').textContent).toBe('false');
    expect(screen.getByTestId('order').textContent).toBe('ORD_77');

    fireEvent.click(screen.getByRole('button', { name: 'Complete Payment' }));
    expect(screen.getByTestId('credits').textContent).toBe('10');
    expect(screen.getByTestId('low-balance').textContent).toBe('false');
    expect(screen.getByTestId('order').textContent).toBe('none');
  });
});
