import React from 'react';
import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';

const { getStoredBookmarksMock, updateBookmarkStatusMock, saveStoredBookmarksMock } = vi.hoisted(() => ({
  getStoredBookmarksMock: vi.fn(),
  updateBookmarkStatusMock: vi.fn(),
  saveStoredBookmarksMock: vi.fn(),
}));

vi.mock('../utils/bookmarkDeckUtils', () => ({
  getStoredBookmarks: getStoredBookmarksMock,
  updateBookmarkStatus: updateBookmarkStatusMock,
  saveStoredBookmarks: saveStoredBookmarksMock,
}));

import QuestionBookmarkDeckModal from './QuestionBookmarkDeckModal';

describe('QuestionBookmarkDeckModal', () => {
  afterEach(() => {
    cleanup();
    vi.clearAllMocks();
  });

  const sampleBookmarks = [
    {
      id: 'q-1',
      role: 'SDE-1',
      questionText: 'What is consistent hashing?',
      modelAnswer: 'Maps keys and nodes onto a hash ring to minimize key movement.',
      status: 'NEEDS_REVISION',
    },
    {
      id: 'q-2',
      role: 'Backend',
      questionText: 'Explain ACID properties.',
      modelAnswer: 'Atomicity, Consistency, Isolation, Durability.',
      status: 'MASTERED',
    },
  ];

  it('loads bookmarks, flips cards, filters by mastery, removes items, and dismisses on Escape', () => {
    getStoredBookmarksMock.mockReturnValue(sampleBookmarks);
    updateBookmarkStatusMock.mockReturnValue([
      { ...sampleBookmarks[0], status: 'MASTERED' },
      sampleBookmarks[1],
    ]);

    const onClose = vi.fn();
    render(<QuestionBookmarkDeckModal isOpen onClose={onClose} />);

    expect(screen.getByText('2 Saved')).toBeDefined();
    expect(screen.getByText('What is consistent hashing?')).toBeDefined();

    fireEvent.click(screen.getByText('What is consistent hashing?'));
    expect(screen.getByText(/Maps keys and nodes onto a hash ring/i)).toBeDefined();

    fireEvent.click(screen.getAllByRole('button', { name: 'Mastered' })[0]);
    expect(screen.queryByText(/Maps keys and nodes onto a hash ring/i)).toBeNull();
    expect(screen.getByText('Explain ACID properties.')).toBeDefined();

    fireEvent.click(screen.getByRole('button', { name: 'All Cards' }));
    fireEvent.click(screen.getByRole('button', { name: /Needs Practice/i }));
    expect(updateBookmarkStatusMock).toHaveBeenCalledWith('q-1', 'MASTERED');

    const removeButtons = screen.getAllByTitle('Remove bookmark');
    fireEvent.click(removeButtons[0]);
    expect(saveStoredBookmarksMock).toHaveBeenCalledTimes(1);

    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
