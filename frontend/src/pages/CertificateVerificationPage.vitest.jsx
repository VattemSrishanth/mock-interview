import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, waitFor, cleanup } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';

const { axiosGetMock } = vi.hoisted(() => ({
  axiosGetMock: vi.fn(),
}));

vi.mock('axios', () => ({
  default: {
    get: axiosGetMock,
  },
}));

vi.mock('../components/ReportQrCode', () => ({
  default: ({ value }) => <div data-testid="cert-qr" data-value={value} />,
}));

import CertificateVerificationPage from './CertificateVerificationPage';

describe('CertificateVerificationPage', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders verified certificate details when token lookup succeeds', async () => {
    axiosGetMock.mockResolvedValueOnce({
      data: {
        candidateName: 'Vattem Srishanth',
        jobRole: 'Backend Engineer',
        interviewType: 'System Design',
        overallScore: 93,
        readinessTier: 'HIRE_READY',
        issuedAt: '2026-12-05T10:00:00Z',
        certificateHash: 'sha256:abc123',
      },
    });

    render(
      <MemoryRouter initialEntries={['/certificate/tok-123']}>
        <Routes>
          <Route path="/certificate/:shareToken" element={<CertificateVerificationPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('CRYPTOGRAPHICALLY VERIFIED')).toBeDefined();
      expect(screen.getByText('Vattem Srishanth')).toBeDefined();
      expect(screen.getByText('93%')).toBeDefined();
    });
  });

  it('renders error panel when certificate token lookup fails', async () => {
    axiosGetMock.mockRejectedValueOnce({ response: { data: { message: 'Token revoked' } } });

    render(
      <MemoryRouter initialEntries={['/certificate/bad-tok']}>
        <Routes>
          <Route path="/certificate/:shareToken" element={<CertificateVerificationPage />} />
        </Routes>
      </MemoryRouter>
    );

    await waitFor(() => {
      expect(screen.getByText('Certificate Verification Failed')).toBeDefined();
      expect(screen.getByText('Token revoked')).toBeDefined();
    });
  });
});
