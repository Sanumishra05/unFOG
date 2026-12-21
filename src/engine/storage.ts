import type { BriefReview } from './types';

const STORAGE_KEY = 'unfog_local_drafts_v1';

export function loadDrafts(): BriefReview[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed as BriefReview[];
  } catch {
    return [];
  }
}

export function saveDraft(review: BriefReview): BriefReview[] {
  if (typeof window === 'undefined') return [];
  const existing = loadDrafts();
  const idx = existing.findIndex((d) => d.id === review.id);
  const updatedList =
    idx >= 0
      ? existing.map((d, i) => (i === idx ? review : d))
      : [review, ...existing].slice(0, 40);

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList));
  } catch {
    // Handle storage quota silently by keeping latest 15
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updatedList.slice(0, 15)));
  }
  return updatedList;
}

export function deleteDraft(id: string): BriefReview[] {
  if (typeof window === 'undefined') return [];
  const updated = loadDrafts().filter((d) => d.id !== id);
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
  return updated;
}

export function clearAllDrafts(): void {
  if (typeof window === 'undefined') return;
  window.localStorage.removeItem(STORAGE_KEY);
}
