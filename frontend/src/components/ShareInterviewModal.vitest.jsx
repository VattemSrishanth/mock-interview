import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react';

const { getShareStatusMock, toggleShareMock, openLinkedInMock, openWhatsAppMock, openTwitterMock } = vi.hoisted(() => ({
  getShareStatusMock: vi.fn(),
  toggleShareMock: vi.fn(),
  openLinkedInMock: vi.fn(),
  openWhatsAppMock: vi.fn(),
  openTwitterMock: vi.fn(),
}));

vi.mock('../api/share', () => ({
  shareApi: {
    getShareStatus: getShareStatusMock,
    toggleShare: toggleShareMock,
  },
}));

vi.mock('./ReportQrCode', () => ({
  default: ({ value, label }) => (
    <div data-testid="report-qr-code" data-value={value}>
      {label}
    </div>
  ),
}));

vi.mock('../utils/socialShareUtils', () => ({
  openLinkedInShare: openLinkedInMock,
  openWhatsAppShare: openWhatsAppMock,
  openTwitterShare: openTwitterMock,
}));

import ShareInterviewModal from './ShareInterviewModal';

describe('ShareInterviewModal', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  it('renders nothing when closed', () => {
    const { container } = render(
      <ShareInterviewModal interviewId={42} isOpen={false} onClose={() => {}} />
    );
    expect(container.innerHTML).toBe('');
    expect(getShareStatusMock).not.toHaveBeenCalled();
  });

  it('loads private share status and enables public sharing on toggle', async () => {
    getShareStatusMock.mockResolvedValueOnce({ isPubliclyShared: false, shareToken: null });
    toggleShareMock.mockResolvedValueOnce({ isPubliclyShared: true, shareToken: 'tok_abc1234567' });

    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      value: { writeText },
      configurable: true,
    });

    render(<ShareInterviewModal interviewId={42} isOpen onClose={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('Report is Private')).toBeDefined();
    });

    const buttons = screen.getAllByRole('button');
    // Close button is index 0; toggle button is index 1 in private view
    fireEvent.click(buttons[1]);

    await waitFor(() => {
      expect(screen.getByText('Public Sharing Active')).toBeDefined();
    });

    const expectedUrl = `${window.location.origin}/report/tok_abc1234567`;
    expect(screen.getByDisplayValue(expectedUrl)).toBeDefined();
    expect(screen.getByTestId('report-qr-code').getAttribute('data-value')).toBe(expectedUrl);

    fireEvent.click(screen.getByRole('button', { name: 'Copy' }));
    await waitFor(() => {
      expect(writeText).toHaveBeenCalledWith(expectedUrl);
      expect(screen.getByRole('status')).toBeDefined();
    });

    fireEvent.click(screen.getByTitle('Share to LinkedIn'));
    fireEvent.click(screen.getByTitle('Share to WhatsApp'));
    fireEvent.click(screen.getByTitle('Share on X / Twitter'));
    expect(openLinkedInMock).toHaveBeenCalledWith({ shareUrl: expectedUrl });
    expect(openWhatsAppMock).toHaveBeenCalledWith({ shareUrl: expectedUrl });
    expect(openTwitterMock).toHaveBeenCalledWith({ shareUrl: expectedUrl });
  });

  it('displays error notice when initial status load fails', async () => {
    getShareStatusMock.mockRejectedValueOnce(new Error('Network down'));

    render(<ShareInterviewModal interviewId={99} isOpen onClose={() => {}} />);

    await waitFor(() => {
      expect(screen.getByText('Could not load sharing status.')).toBeDefined();
    });
  });

  it('dismisses the share dialog cleanly when Escape is pressed', async () => {
    getShareStatusMock.mockResolvedValueOnce({ isPubliclyShared: false, shareToken: null });
    const onClose = vi.fn();

    render(<ShareInterviewModal interviewId={42} isOpen onClose={onClose} />);

    await waitFor(() => {
      expect(screen.getByRole('dialog', { name: 'Share Interview Report' })).toBeDefined();
    });

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
