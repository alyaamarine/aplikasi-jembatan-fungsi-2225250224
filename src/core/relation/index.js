/**
 * core/relation — analisis relasi: fungsi atau bukan, domain/kodomain/range,
 * cek kewajaran (F8), dan diagnosis miskonsepsi jawaban range (IL01).
 *
 * @typedef {number|string} Value
 * @typedef {[Value, Value]} Pair
 */

const key = (v) => (typeof v === 'number' ? `n:${v}` : `s:${v}`);
const same = (a, b) => key(a) === key(b);
const has = (arr, v) => arr.some((u) => same(u, v));
const uniq = (arr) => arr.filter((v, i) => arr.findIndex((u) => same(u, v)) === i);

/**
 * @param {Value[]} domain @param {Value[]} codomain @param {Pair[]} pairs
 */
export function analyze(domain, codomain, pairs) {
  const valid = pairs.filter(([x, y]) => has(domain, x) && has(codomain, y));
  const range = codomain.filter((y) => valid.some(([, b]) => same(b, y)));
  const violations = [];
  for (const x of domain) {
    const ys = uniq(valid.filter(([a]) => same(a, x)).map(([, b]) => b));
    if (ys.length === 0) violations.push({ type: 'no_image', x });
    else if (ys.length > 1) violations.push({ type: 'multiple_images', x, ys });
  }
  return {
    domain: [...domain],
    codomain: [...codomain],
    range,
    isFunction: violations.length === 0 && domain.length > 0,
    violations,
  };
}

/** Kalimat alasan berbahasa santai. */
export function explainFunction(info) {
  if (info.domain.length === 0) return 'Himpunan kiri (domain) masih kosong.';
  if (info.isFunction) return 'Ya, fungsi: setiap anggota kiri punya tepat satu panah.';
  const v = info.violations[0];
  if (v.type === 'no_image') return `Bukan fungsi: ${v.x} belum punya panah.`;
  return `Bukan fungsi: ${v.x} punya ${v.ys.length} panah (harus tepat satu).`;
}

/** Cek kewajaran: semua jawaban range harus ada di kodomain. */
export function checkRangeSubset(answer, codomain) {
  const outside = answer.filter((v) => !has(codomain, v));
  return { ok: outside.length === 0, outside };
}

/**
 * Diagnosis jawaban range siswa.
 * @returns {{type:'correct'}|{type:'codomain_as_range'}|{type:'domain_as_range'}|{type:'missing',values:Value[]}|{type:'extra',values:Value[]}}
 */
export function diagnoseRangeAnswer(answer, info) {
  const ans = uniq(answer);
  const missing = info.range.filter((v) => !has(ans, v));
  const extra = ans.filter((v) => !has(info.range, v));
  if (missing.length === 0 && extra.length === 0) return { type: 'correct' };
  const isSet = (a, b) => a.length === b.length && a.every((v) => has(b, v));
  if (info.codomain.length > info.range.length && isSet(ans, uniq(info.codomain))) return { type: 'codomain_as_range' };
  if (isSet(ans, uniq(info.domain)) && !isSet(info.domain, info.range)) return { type: 'domain_as_range' };
  if (extra.length > 0 && extra.every((v) => has(info.codomain, v))) return { type: 'codomain_as_range' };
  if (extra.length > 0) return { type: 'extra', values: extra };
  return { type: 'missing', values: missing };
}

/**
 * Bandingkan panah buatan siswa dengan kunci (soal "gambar panah").
 * @returns {{type:'correct'}|{type:'swapped_pair'}|{type:'draw_missing',values:Pair[]}|{type:'draw_extra',values:Pair[]}}
 */
export function comparePairs(answer, expected) {
  const pk = ([x, y]) => `${key(x)}>${key(y)}`;
  const a = new Set(answer.map(pk));
  const e = new Set(expected.map(pk));
  const missing = expected.filter((p) => !a.has(pk(p)));
  const extra = answer.filter((p) => !e.has(pk(p)));
  if (!missing.length && !extra.length) return { type: 'correct' };
  if (extra.length && extra.every(([x, y]) => e.has(pk([y, x])))) return { type: 'swapped_pair' };
  if (extra.length) return { type: 'draw_extra', values: extra };
  return { type: 'draw_missing', values: missing };
}

/** Urutkan angka naik; string tetap urutan asli. */
export function sortValues(arr) {
  return arr.every((v) => typeof v === 'number') ? [...arr].sort((a, b) => a - b) : [...arr];
}
