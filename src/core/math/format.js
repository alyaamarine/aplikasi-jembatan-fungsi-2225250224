/** Utilitas tampilan angka gaya Indonesia (minus tipografis, pemisah ribuan titik). */

export const MINUS = '−';

/** Bulatkan untuk menghindari galat floating point (0.1 + 0.2). */
export function clean(n) {
  const r = Math.round(n * 1e9) / 1e9;
  return Object.is(r, -0) ? 0 : r;
}

/** 1500 -> "1.500", -3 -> "−3", 2.5 -> "2,5" */
export function fmt(n) {
  const v = clean(n);
  const abs = Math.abs(v).toLocaleString('id-ID', { maximumFractionDigits: 4 });
  return v < 0 ? MINUS + abs : abs;
}

/** Bilangan negatif diberi kurung: -2 -> "(−2)" */
export function paren(n) {
  return clean(n) < 0 ? `(${fmt(n)})` : fmt(n);
}

/**
 * Baca jawaban siswa: menerima "-6", "−6", " 6 ", "2,5", "1.500" (ribuan).
 * @returns {number|null}
 */
export function parseAnswer(text) {
  if (text == null) return null;
  let s = String(text).trim().replace(/[−–]/g, '-').replace(/\s+/g, '');
  if (s === '' || s === '-') return null;
  // "1.500" atau "12.000" = ribuan; "2,5" = desimal
  if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  s = s.replace(',', '.');
  if (!/^-?\d+(\.\d+)?$/.test(s)) return null;
  return Number(s);
}
