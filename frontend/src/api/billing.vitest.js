import { describe, it, expect, vi, afterEach } from 'vitest';

const { getMock, postMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  postMock: vi.fn(),
}));

vi.mock('./client', () => ({
  default: { get: getMock, post: postMock },
}));

import { billingApi } from './billing';

describe('billingApi', () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it('requests wallet, plans, transactions, and referral stats endpoints', async () => {
    getMock.mockResolvedValue({ data: { ok: true } });

    await billingApi.getWallet();
    await billingApi.getPlans();
    await billingApi.getTransactions();
    await billingApi.getReferralStats();

    expect(getMock).toHaveBeenNthCalledWith(1, '/billing/wallet');
    expect(getMock).toHaveBeenNthCalledWith(2, '/billing/plans');
    expect(getMock).toHaveBeenNthCalledWith(3, '/billing/transactions');
    expect(getMock).toHaveBeenNthCalledWith(4, '/billing/referral/stats');
  });

  it('trims optional referral codes when creating orders and validating codes', async () => {
    postMock.mockResolvedValue({ data: { orderId: 'ORD_1' } });

    await billingApi.createOrder({ planTier: 'STARTER_PACK_149', referralCode: '  CAMPUS50  ' });
    await billingApi.validateReferral({ referralCode: '  ALEX-42 ', planTier: 'SINGLE_MOCK_49' });
    await billingApi.verifyPayment({ orderId: 'ORD_1', paymentId: 'PAY_1', signature: 'sig', upiId: 'u@upi' });

    expect(postMock).toHaveBeenNthCalledWith(1, '/billing/create-order', {
      planTier: 'STARTER_PACK_149',
      referralCode: 'CAMPUS50',
    });
    expect(postMock).toHaveBeenNthCalledWith(2, '/billing/referral/validate', {
      referralCode: 'ALEX-42',
      planTier: 'SINGLE_MOCK_49',
    });
    expect(postMock).toHaveBeenNthCalledWith(3, '/billing/verify-payment', {
      orderId: 'ORD_1',
      paymentId: 'PAY_1',
      signature: 'sig',
      upiId: 'u@upi',
    });
  });
});
