/**
 * Local storage persistence and review helpers for interview question bookmark flashcards.
 */

const STORAGE_KEY = 'intervai_question_bookmarks';
const VALID_STATUSES = new Set(['NEEDS_REVISION', 'MASTERED']);

export function getStoredBookmarks() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    console.error('Failed to parse question bookmarks', e);
    return [];
  }
}

export function saveStoredBookmarks(bookmarks) {
  try {
    const safeList = Array.isArray(bookmarks) ? bookmarks : [];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(safeList));
  } catch (e) {
    console.error('Failed to save question bookmarks', e);
  }
}

export function toggleBookmarkQuestion(questionObj) {
  const list = getStoredBookmarks();
  if (!questionObj || !questionObj.id) return list;
  const existingIdx = list.findIndex((q) => q.id === questionObj.id);

  if (existingIdx >= 0) {
    list.splice(existingIdx, 1);
  } else {
    list.unshift({
      ...questionObj,
      savedAt: new Date().toISOString(),
      status: 'NEEDS_REVISION', // 'NEEDS_REVISION' or 'MASTERED'
    });
  }
  saveStoredBookmarks(list);
  return list;
}

export function updateBookmarkStatus(id, newStatus) {
  const list = getStoredBookmarks();
  if (!id || !VALID_STATUSES.has(newStatus)) {
    return list;
  }
  const item = list.find((q) => q.id === id);
  if (item) {
    item.status = newStatus;
    saveStoredBookmarks(list);
  }
  return list;
}

export function isQuestionBookmarked(id) {
  if (!id) return false;
  return getStoredBookmarks().some((q) => q.id === id);
}

export function countBookmarksByStatus() {
  const list = getStoredBookmarks();
  let needsRevision = 0;
  let mastered = 0;
  for (const item of list) {
    if (item.status === 'MASTERED') {
      mastered += 1;
    } else {
      needsRevision += 1;
    }
  }
  return {
    total: list.length,
    needsRevision,
    mastered,
  };
}
