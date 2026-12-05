import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

const { useWalletMock, verifyPaymentMock } = vi.hoisted(() => ({
  useWalletMock: vi.fn(),
  verifyPaymentMock: vi.fn(),
}));

vi.mock('../context/WalletContext', () => ({
  useWallet: useWalletMock,
}));

vi.mock('../api/billing', () => ({
  billingApi: {
    verifyPayment: verifyPaymentMock,
  },
}));

vi.mock('./ReportQrCode', () => ({
  default: ({ value }) => <div data-testid="upi-qr" data-value={value} />,
}));

import UpiCheckoutModal from './UpiCheckoutModal';

describe('UpiCheckoutModal', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('returns null when there is no active order', () => {
    useWalletMock.mockReturnValue({
      activeOrder: null,
      closeUpiCheckout: vi.fn(),
      handlePaymentSuccess: vi.fn(),
    });

    const { container } = render(<UpiCheckoutModal />);
    expect(container.innerHTML).toBe('');
  });

  it('copies UPI VPA, submits UTR verification, and shows success state', async () => {
    const closeUpiCheckout = vi.fn();
    const handlePaymentSuccess = vi.fn();
    useWalletMock.mockReturnValue({
      activeOrder: {
        orderId: 'ORD_909',
        creditsToGrant: 5,
        finalAmountPaise: 14900,
        upiPayeeVpa: 'intervai@upi',
        upiDeepLink: 'upi://pay?pa=intervai@upi&am=149',
        appliedReferralCode: 'CAMPUS10',
      },
      closeUpiCheckout,
      handlePaymentSuccess,
    });

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    verifyPaymentMock.mockResolvedValueOnce({ totalAvailableInterviews: 6, canStartInterview: true });

    render(<UpiCheckoutModal />);

    expect(screen.getByText('Ref: ORD_909')).toBeDefined();
    expect(screen.getByText('₹149')).toBeDefined();
    expect(screen.getByTestId('upi-qr').getAttribute('data-value')).toBe('upi://pay?pa=intervai@upi&am=149');

    fireEvent.click(screen.getByRole('button', { name: /Copy VPA/i }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith('intervai@upi');
      expect(screen.getByText('Copied!')).toBeDefined();
    });

    fireEvent.change(screen.getByLabelText(/UPI Reference \/ UTR Number/i), {
      target: { value: 'UTR123456' },
    });
    fireEvent.click(screen.getByRole('button', { name: /I Have Paid ₹149/i }));

    await waitFor(() => {
      expect(verifyPaymentMock).toHaveBeenCalledWith({
        orderId: 'ORD_909',
        paymentId: 'UTR123456',
        upiId: 'candidate@upi',
      });
      expect(screen.getByText('Payment Verified Successfully!')).toBeDefined();
    });
  });
});
