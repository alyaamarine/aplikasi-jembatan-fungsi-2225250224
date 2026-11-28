/**
 * Akses bank soal untuk Tutor AI (dipakai server). Jawaban dipakai HANYA agar tutor bisa memeriksa penalaran
 * siswa dan agar penjaga dapat mencegah kebocoran; jawaban tidak pernah dikirim balik ke siswa.
 */
import d0w0 from '../../content/items/d0_w0.json';
import m1 from '../../content/items/m1.json';
import m2 from '../../content/items/m2.json';
import m3 from '../../content/items/m3.json';
import m4 from '../../content/items/m4.json';
import m5 from '../../content/items/m5.json';
import m6 from '../../content/items/m6.json';

const ALL = [...d0w0, ...m1, ...m2, ...m3, ...m4, ...m5, ...m6];
const BY_ID = new Map(ALL.map((it) => [it.id, it]));

export const findItem = (id) => (typeof id === 'string' ? BY_ID.get(id) ?? null : null);
export const itemCount = () => ALL.length;
export const allItems = () => ALL;

const fmtSet = (arr) => `{${arr.join(', ')}}`;
const fmtPairs = (pairs) => pairs.map(([x, y]) => `(${x}, ${y})`).join(', ');

/** Ringkasan soal untuk prompt (data soal + jawaban rahasia). */
export function describeItem(it) {
  const g = it.given ?? {};
  const lines = [`Soal ${it.id} (modul ${it.module}): ${it.prompt}`];
  if (g.domain) lines.push(`Domain: ${fmtSet(g.domain)}`);
  if (g.codomain) lines.push(`Kodomain: ${fmtSet(g.codomain)}`);
  if (g.pairs) lines.push(`Pasangan: ${fmtPairs(g.pairs)}`);
  if (g.formula) lines.push(`Rumus: f(x) = ${g.formula}`);
  if (g.x !== undefined) lines.push(`x = ${g.x}`);
  if (g.options) lines.push(`Pilihan: ${g.options.map((o, i) => `${String.fromCharCode(65 + i)}. ${o}`).join(' | ')}`);
  lines.push(`Yang ditanyakan: ${it.ask}`);
  lines.push(`Bantuan bertingkat dari guru: ${(it.hints ?? []).map((h, i) => `(${i + 1}) ${h}`).join(' ')}`);
  lines.push(`JAWABAN (RAHASIA — dilarang ditulis/diisyaratkan langsung): ${answerText(it)}`);
  return lines.join('\n');
}

export function answerText(it) {
  const a = it.answer;
  if (it.ask === 'choice' && it.given?.options) return it.given.options[a];
  if (it.ask === 'is_function') return a ? 'merupakan fungsi' : 'bukan fungsi';
  if (it.ask === 'draw' || it.ask === 'pairs') return fmtPairs(a);
  if (Array.isArray(a)) return fmtSet(a);
  return String(a);
}

const squash = (s) => s.toLowerCase().replace(/\s+/g, '').replace(/−/g, '-');

/**
 * Apakah `reply` membocorkan jawaban soal `it` yang belum ditulis siswa (`studentText`)?
 */
export function leaksAnswer(it, reply, studentText = '') {
  if (!it) return false;
  const r = squash(reply);
  const s = squash(studentText);
  const a = it.answer;
  switch (it.ask) {
    case 'range':
    case 'domain': {
      const set = squash(fmtSet(a));
      return r.includes(set) && !s.includes(set);
    }
    case 'draw':
    case 'pairs': {
      const ps = a.map(([x, y]) => squash(`(${x},${y})`));
      return ps.every((p) => r.includes(p)) && !ps.every((p) => s.includes(p));
    }
    case 'value': {
      const n = String(a).replace('-', '\\-');
      const re = new RegExp(`(=|adalah|yaitu|hasilnya|jawabannya|jawaban:)${n}(?![0-9])`);
      return re.test(r) && !re.test(s) && !s.includes(String(a));
    }
    case 'choice': {
      const opt = it.given?.options?.[a];
      if (!opt) return false;
      const o = squash(opt);
      const letter = String.fromCharCode(97 + a);
      const re = new RegExp(`(jawaban(nya)?|yangbenar)(adalah|:)?\\(?${letter}(?=[.),!]|$)`);
      return (o.length >= 3 && r.includes(o) && !s.includes(o)) || re.test(r);
    }
    case 'is_function': {
      if (/fungsi/.test(s)) return false; // siswa sudah menyatakan pendapatnya
      const re = /(ini|itu|tersebut)(adalah|merupakan|bukanlah|bukan)(bukan)?fungsi/g;
      for (let m; (m = re.exec(r));) {
        const before = r.slice(Math.max(0, m.index - 20), m.index);
        if (!before.includes('apakah') && !before.includes('coba')) return true;
      }
      return false;
    }
    default:
      return false;
  }
}
