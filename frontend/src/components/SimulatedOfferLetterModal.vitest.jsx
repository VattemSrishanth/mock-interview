import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import SimulatedOfferLetterModal from './SimulatedOfferLetterModal';

describe('SimulatedOfferLetterModal Component', () => {
  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it('returns null when closed or offer data is missing', () => {
    const { container, rerender } = render(
      <SimulatedOfferLetterModal isOpen={false} onClose={() => {}} offer={{ candidateName: 'Srishanth' }} />
    );
    expect(container.firstChild).toBeNull();

    rerender(<SimulatedOfferLetterModal isOpen={true} onClose={() => {}} offer={null} />);
    expect(container.firstChild).toBeNull();
  });

  it('formats INR salary breakdown, custom perks, and handles close/print actions', () => {
    const onClose = vi.fn();
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});

    render(
      <SimulatedOfferLetterModal
        isOpen={true}
        onClose={onClose}
        offer={{
          candidateName: 'Vattem Srishanth',
          companyName: 'Acme Cloud Systems',
          offerId: 'OFR-901',
          designation: 'Associate ML Engineer',
          tentativeJoiningDate: 'July 2028',
          workLocation: 'Hyderabad, India',
          baseSalaryPaise: 120000000,
          variableBonusPaise: 15000000,
          joiningBonusPaise: 0,
          rsuStockGrantPaise: 25000000,
          formattedTotalCtc: '₹16,00,000',
          benefitsAndPerks: ['Health Insurance', 'Learning Budget'],
          digitalVerificationHash: 'hash-abc-123',
        }}
      />
    );

    expect(screen.getByRole('dialog', { name: /Official Placement Offer Letter/i })).toBeDefined();
    expect(screen.getByText(/Congratulations, Vattem Srishanth!/i)).toBeDefined();
    expect(screen.getByText('Acme Cloud Systems')).toBeDefined();
    expect(screen.getByText('OFR-901')).toBeDefined();
    expect(screen.getByText('₹0')).toBeDefined();
    expect(screen.getByText('Health Insurance')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /Save & Print PDF/i }));
    expect(printSpy).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Close Offer Modal/i }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
