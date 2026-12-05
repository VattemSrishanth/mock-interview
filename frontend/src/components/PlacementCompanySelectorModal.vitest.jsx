import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

const { getCompaniesMock } = vi.hoisted(() => ({
  getCompaniesMock: vi.fn(),
}));

vi.mock('../api/placement', () => ({
  placementApi: {
    getCompanies: getCompaniesMock,
  },
}));

import PlacementCompanySelectorModal from './PlacementCompanySelectorModal';

describe('PlacementCompanySelectorModal', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  const companies = [
    {
      slug: 'google',
      companyName: 'Google',
      targetRole: 'SWE L3',
      tier: 'TIER_1_PRODUCT',
      isFeatured: true,
      averagePackageLpa: '45 LPA',
      roundsCount: 4,
      cutOffPercentage: 85,
      primaryFocus: 'Graphs & System Scale',
      roundNames: ['Phone Screen', 'Onsite DSA'],
      commonTopics: ['Dynamic Programming'],
      recruiterProTip: 'Think aloud clearly.',
    },
    {
      slug: 'tcs',
      companyName: 'TCS Digital',
      targetRole: 'Systems Engineer',
      tier: 'TIER_3_ENTERPRISE',
      isFeatured: false,
      averagePackageLpa: '7 LPA',
      roundsCount: 2,
      cutOffPercentage: 65,
      primaryFocus: 'Core Java & SQL',
      roundNames: ['Aptitude', 'Technical HR'],
      commonTopics: ['Joins'],
      recruiterProTip: 'Keep SQL basics sharp.',
    },
  ];

  it('loads catalog, filters by tier/search, selects a company, and dismisses on Escape', async () => {
    getCompaniesMock.mockResolvedValueOnce(companies);
    const onClose = vi.fn();
    const onSelectCompany = vi.fn();

    render(
      <PlacementCompanySelectorModal
        isOpen
        onClose={onClose}
        onSelectCompany={onSelectCompany}
      />
    );

    await waitFor(() => {
      expect(screen.getByText('Start Google Mock Drive')).toBeDefined();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Mass Recruiters' }));
    expect(screen.queryByText('HOT')).toBeNull();

    fireEvent.click(screen.getByText('TCS Digital'));
    expect(screen.getByText('Start TCS Digital Mock Drive')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: /Start TCS Digital Mock Drive/i }));
    expect(onSelectCompany).toHaveBeenCalledWith(companies[1]);
    expect(onClose).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(2);
  });
});
