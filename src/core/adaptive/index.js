/**
 * core/adaptive — jalur belajar dari hasil Cek Kesiapan (F11, content.md §8).
 * Hasil per butir = benar pada percobaan pertama (firstTry).
 */
export const NEG_ITEMS = ['D0-VALUE-001', 'D0-VALUE-002', 'D0-VALUE-003', 'D0-VALUE-004'];
export const NOTATION_ITEM = 'D0-SET-006';

/** Benar D1–D4 < 3 → pemanasan bilangan negatif (W0) sebelum M4. */
export function needsWarmup(d0) {
  if (!d0?.done || !d0.results) return false;
  return NEG_ITEMS.filter((id) => d0.results[id]).length < 3;
}

/** D6 salah → sorotan Kamus Notasi perlu ditonjolkan. */
export function needsNotationSupport(d0) {
  return Boolean(d0?.done && d0.results && d0.results[NOTATION_ITEM] === false);
}
