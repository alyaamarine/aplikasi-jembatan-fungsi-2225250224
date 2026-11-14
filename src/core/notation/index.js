/**
 * core/notation — Penerjemah notasi ke "bahasa santai" (F4).
 * Menerima glosarium sebagai argumen agar modul tetap murni (tanpa impor JSON/DOM).
 */
import { fmt } from '../math/format.js';

const SET_NAMES = {
  R: { name: 'bilangan real', note: 'semua angka, termasuk pecahan dan desimal', discrete: false },
  Z: { name: 'bilangan bulat', note: 'tanpa pecahan', discrete: true, min: -Infinity },
  N: { name: 'bilangan asli', note: '1, 2, 3, …', discrete: true, min: 1 },
  C: { name: 'bilangan cacah', note: '0, 1, 2, 3, …', discrete: true, min: 0 },
};

function normalize(src) {
  return String(src)
    .replace(/[−–]/g, '-')
    .replace(/<=/g, '≤').replace(/>=/g, '≥')
    .replace(/\s+/g, ' ')
    .trim();
}

function detectSet(text) {
  const t = text.toLowerCase();
  if (/bilangan\s+cacah/.test(t)) return SET_NAMES.C;
  if (/bilangan\s+asli/.test(t) || /∈\s*n\b/i.test(text)) return SET_NAMES.N;
  if (/bilangan\s+bulat/.test(t) || /∈\s*z\b/i.test(text)) return SET_NAMES.Z;
  if (/bilangan\s+real/.test(t) || /∈\s*r\b/i.test(text)) return SET_NAMES.R;
  return null;
}

const NUM = '(-?\\d+(?:[.,]\\d+)?)';
const num = (s) => Number(s.replace(',', '.'));

/** Ambil batas bawah/atas dari syarat. */
function parseBounds(cond) {
  let m = cond.match(new RegExp(`${NUM}\\s*([<≤])\\s*x\\s*([<≤])\\s*${NUM}`));
  if (m) return { lo: num(m[1]), loIn: m[2] === '≤', hi: num(m[4]), hiIn: m[3] === '≤' };
  m = cond.match(new RegExp(`x\\s*([<≤>≥])\\s*${NUM}`));
  if (m) {
    const v = num(m[2]);
    if (m[1] === '<' || m[1] === '≤') return { hi: v, hiIn: m[1] === '≤' };
    return { lo: v, loIn: m[1] === '≥' };
  }
  m = cond.match(new RegExp(`${NUM}\\s*([<≤>≥])\\s*x`));
  if (m) {
    const v = num(m[1]);
    if (m[2] === '<' || m[2] === '≤') return { lo: v, loIn: m[2] === '≤' };
    return { hi: v, hiIn: m[2] === '≥' };
  }
  return null;
}

/**
 * Daftar anggota himpunan diskrit berhingga, atau null bila tak terhingga/kontinu.
 * @param {string} source mis. "{x | -2 ≤ x ≤ 3, x ∈ Z}" atau "{1, 2, 3}"
 * @returns {number[]|null}
 */
export function enumerate(source) {
  const s = normalize(source);
  const roster = s.match(/^\{\s*(-?\d[\d.,\s-]*)\}$/);
  if (roster && !s.includes('|')) {
    const items = s.slice(1, -1).split(',').map((t) => t.trim()).filter(Boolean);
    if (items.every((t) => /^-?\d+(\.\d+)?$/.test(t))) return items.map(Number);
  }
  if (/^-?\d+(\.\d+)?(\s*,\s*-?\d+(\.\d+)?)*$/.test(s)) return s.split(',').map((t) => Number(t.trim()));
  const set = detectSet(s);
  const b = parseBounds(s);
  if (!set || !set.discrete || !b) return null;
  let lo = b.lo ?? set.min;
  let hi = b.hi;
  if (hi === undefined || !Number.isFinite(lo)) return null;
  lo = b.lo === undefined ? lo : b.loIn ? Math.ceil(lo) : Math.floor(lo) + 1;
  hi = b.hiIn ? Math.floor(hi) : Math.ceil(hi) - 1;
  if (set.min !== undefined && Number.isFinite(set.min)) lo = Math.max(lo, set.min);
  if (hi - lo > 50 || hi < lo) return hi < lo ? [] : null;
  const out = [];
  for (let v = lo; v <= hi; v++) out.push(v);
  return out;
}

/**
 * Terjemahkan notasi himpunan ke kalimat sehari-hari.
 * @param {string} source
 * @returns {{sentence:string, parts:{symbol:string, casual:string}[]}}
 */
export function toCasual(source, glossary = {}) {
  const s = normalize(source);
  const parts = tokenize(s, glossary);
  const set = detectSet(s);
  const b = parseBounds(s);

  if (/^\{.*\}$/.test(s) && !s.includes('|')) {
    const list = enumerate(s);
    if (list) return { sentence: `Kumpulan angka ${list.map(fmt).join(', ')}.`, parts };
  }
  if (!s.includes('|') && !b) {
    return { sentence: parts.map((p) => `"${p.symbol}" artinya ${p.casual}`).join('; ') || 'Notasi ini belum dikenali.', parts };
  }

  const setText = set ? set.name : 'angka';
  let cond = '';
  if (b && b.lo !== undefined && b.hi !== undefined) {
    const ends = b.loIn && b.hiIn ? 'kedua ujungnya ikut'
      : !b.loIn && !b.hiIn ? 'kedua ujungnya tidak ikut'
      : b.loIn ? `${fmt(b.lo)} ikut, ${fmt(b.hi)} tidak ikut` : `${fmt(b.lo)} tidak ikut, ${fmt(b.hi)} ikut`;
    cond = ` dari ${fmt(b.lo)} sampai ${fmt(b.hi)} (${ends})`;
  } else if (b && b.hi !== undefined) {
    cond = b.hiIn ? ` yang paling besar ${fmt(b.hi)}` : ` yang lebih kecil dari ${fmt(b.hi)}`;
  } else if (b && b.lo !== undefined) {
    cond = b.loIn ? ` yang paling kecil ${fmt(b.lo)}` : ` yang lebih besar dari ${fmt(b.lo)}`;
  }
  let sentence = `Kumpulan semua ${setText} x${cond}`;
  const list = enumerate(s);
  if (list && list.length > 0 && list.length <= 20) sentence += `, yaitu ${list.map(fmt).join(', ')}`;
  else if (set && !set.discrete) sentence += ` (boleh ${set.note})`;
  return { sentence: sentence + '.', parts };
}

/** Cari simbol-simbol yang ada di kamus. */
export function tokenize(source, glossary = {}) {
  const s = normalize(source);
  const found = [];
  const add = (k) => { const g = glossary[k]; if (g && !found.some((f) => f.key === k)) found.push({ key: k, symbol: g.symbol, casual: g.casual, formal: g.formal }); };
  if (/[{}]/.test(s)) add('set_braces');
  if (s.includes('|')) add('such_that');
  if (s.includes('∉')) add('not_member');
  else if (s.includes('∈')) add('member_of');
  if (s.includes('≤')) add('le');
  if (s.includes('≥')) add('ge');
  if (/<(?!=)/.test(s)) add('lt');
  if (/>(?!=)/.test(s)) add('gt');
  if (/∈\s*N\b/.test(s) || /bilangan asli/i.test(s)) add('naturals');
  if (/bilangan cacah/i.test(s)) add('wholes');
  if (/∈\s*Z\b/.test(s) || /bilangan bulat/i.test(s)) add('integers');
  if (/∈\s*R\b/.test(s) || /bilangan real/i.test(s)) add('reals');
  if (/f\s*:\s*\w\s*→/.test(s)) add('mapping');
  if (/f\(x\)/.test(s)) add('fx');
  return found;
}
