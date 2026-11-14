/**
 * core/hints — hint bertingkat (F10) dan umpan balik per jenis kesalahan.
 * Aturan: jawaban akhir langkah TIDAK pernah ditampilkan sebelum level 3,
 * dan level 3 pun hanya membuka langkah sebelumnya.
 */
import { fmt, paren } from '../math/format.js';

export const AUTO_OFFER_AFTER = 2;

export const FEEDBACK = {
  empty: 'Isi jawabanmu dulu, ya.',
  sign: 'Hampir! Angkanya sudah benar, cek lagi tandanya (positif/negatif).',
  multiply: 'Perkaliannya belum tepat. Hitung dulu tanpa tanda, lalu pikirkan tandanya.',
  add: 'Perkaliannya sudah benar 👍 Sekarang cek lagi penjumlahan/pengurangannya.',
  skipped: 'Masih ada anggota domain yang belum dimasukkan ke mesin.',
  swapped_pair: 'Ingat: (x, y) → angka domain di depan, hasilnya di belakang.',
  codomain_as_range: 'Range hanya angka yang kena panah. Lihat lagi angka yang masih kuning.',
  domain_as_range: 'Itu anggota himpunan kiri (domain). Range ada di himpunan kanan.',
  missing: 'Masih ada anggota range yang belum kamu tulis.',
  extra: 'Ada angka yang bukan hasil dari rumus ini.',
  draw_missing: 'Masih ada panah yang kurang. Cek lagi setiap anggota kiri.',
  draw_extra: 'Ada panah yang tidak sesuai aturan. Ketuk panah itu untuk menghapusnya.',
  wrong_choice: 'Belum tepat. Baca lagi pilihanmu pelan-pelan, ya.',
  is_function_wrong: 'Cek lagi satu per satu: apakah setiap anggota kiri punya tepat satu panah?',
};

const SIGN_RULE = {
  neg_times_neg: 'Negatif × negatif hasilnya positif.',
  neg_times_pos: 'Negatif × positif hasilnya negatif.',
  pos_times_pos: 'Positif × positif hasilnya positif.',
};

/** Pilih contoh sejenis dengan angka berbeda dari soal. */
function similarMultiply(a, x) {
  const a2 = a < 0 ? -2 : 2;
  const x2 = x < 0 ? -4 : 4;
  return `Contoh: ${fmt(a2)} × ${paren(x2)} = ${fmt(a2 * x2)}.`;
}
function similarAdd(tag) {
  if (tag === 'subtract') return 'Contoh: 5 − 7 = −2 (mundur 7 langkah dari 5 di garis bilangan).';
  if (tag === 'add_negative') return 'Contoh: −8 + 3 = −5 (dari −8 maju 3 langkah).';
  return 'Contoh: 8 + 3 = 11.';
}

/**
 * @param {{kind:string, display:string, expected:number, skillTag?:string}} step
 * @param {1|2|3} level
 * @param {{a?:number, x?:number, prevValue?:number}} ctx
 */
export function hintFor(step, level, ctx = {}) {
  if (step.kind === 'multiply') {
    if (level === 1) return `Perhatikan tandanya. ${SIGN_RULE[step.skillTag] ?? ''} Berapa hasil ${step.display.replace(/[−-]/g, '').replace(/[()]/g, '')} kalau tanpa tanda?`;
    if (level === 2) return similarMultiply(ctx.a ?? -1, ctx.x ?? 1);
    const absA = Math.abs(ctx.a ?? 0), absX = Math.abs(ctx.x ?? 0);
    return `${fmt(absA)} × ${fmt(absX)} = ${fmt(absA * absX)}. ${SIGN_RULE[step.skillTag] ?? ''} Jadi hasilnya …`;
  }
  if (step.kind === 'add') {
    if (level === 1) return 'Bayangkan garis bilangan. Mulai dari angka pertama, lalu maju (+) atau mundur (−).';
    if (level === 2) return similarAdd(step.skillTag);
    return `Mulai dari ${fmt(ctx.prevValue ?? 0)}, lalu ${step.display.includes('+') ? 'maju' : 'mundur'} sesuai angka kedua. Hasilnya …`;
  }
  return 'Ikuti langkahnya pelan-pelan.';
}

/** Haruskah hint ditawarkan otomatis? */
export function shouldOfferHint(wrongAttempts) {
  return wrongAttempts >= AUTO_OFFER_AFTER;
}
