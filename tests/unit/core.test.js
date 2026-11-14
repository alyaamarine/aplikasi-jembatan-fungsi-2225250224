import { describe, it, expect } from 'vitest';
import { parse, evaluate, asLinear, evaluateSteps, checkStep, linearToString, ParseError, parseAnswer, fmt } from '../../src/core/math/index.js';
import { analyze, checkRangeSubset, diagnoseRangeAnswer, explainFunction, comparePairs } from '../../src/core/relation/index.js';
import { toCasual, enumerate, tokenize } from '../../src/core/notation/index.js';
import { hintFor, shouldOfferHint } from '../../src/core/hints/index.js';
import glossary from '../../content/notation/glossary.json';

describe('core/math parse & evaluate', () => {
  it.each([
    ['f(x) = 2x + 1', 3, 7],
    ['-3x + 2', -2, 8],
    ['f(x) = −3x + 2', 5, -13],
    ['3x - 4', 0, -4],
    ['-x + 5', 2, 3],
    ['2(x + 1)', 3, 8],
    ['x^2', -3, 9],
    ['0.5x + 1', 4, 3],
    ['1000x + 1000', 5, 6000],
    ['f: x → 2x + 1', 4, 9],
    ['x : 2', 6, 3],
  ])('%s di x=%d → %d', (src, x, y) => {
    expect(evaluate(parse(src), x)).toBeCloseTo(y);
  });

  it('melempar ParseError berbahasa Indonesia', () => {
    expect(() => parse('')).toThrow(ParseError);
    expect(() => parse('2x + ')).toThrow(/belum lengkap/);
    expect(() => parse('2y + 1')).toThrow(/tidak dikenali/);
    expect(() => parse('(2x + 1')).toThrow(/Kurung/);
  });

  it('mengenali bentuk linear', () => {
    expect(asLinear(parse('-3x + 2'))).toEqual({ a: -3, b: 2 });
    expect(asLinear(parse('2(x+1)'))).toEqual({ a: 2, b: 2 });
    expect(asLinear(parse('x^2'))).toBeNull();
    expect(linearToString({ a: -3, b: 2 })).toBe('−3x + 2');
    expect(linearToString({ a: 1, b: -4 })).toBe('x − 4');
  });

  it('langkah substitusi bilangan negatif', () => {
    const [e] = evaluateSteps(parse('-3x + 2'), [-2]);
    expect(e.y).toBe(8);
    expect(e.steps.map((s) => s.kind)).toEqual(['substitute', 'multiply', 'add', 'result']);
    expect(e.steps[1]).toMatchObject({ display: '−3 × (−2)', expected: 6, skillTag: 'neg_times_neg' });
    expect(e.steps[2]).toMatchObject({ display: '6 + 2', expected: 8 });
    expect(e.steps[3].display).toBe('(−2, 8)');
  });

  it('b = 0 tidak punya langkah tambah', () => {
    const [e] = evaluateSteps(parse('3000x'), [4]);
    expect(e.steps.map((s) => s.kind)).toEqual(['substitute', 'multiply', 'result']);
    expect(e.steps[2].display).toBe('(4, 12.000)');
  });

  it('domain kosong', () => {
    expect(evaluateSteps(parse('2x'), [])).toEqual([]);
  });

  it('klasifikasi kesalahan langkah', () => {
    const [e] = evaluateSteps(parse('-3x + 2'), [-2]);
    expect(checkStep(e.steps[1], 6).correct).toBe(true);
    expect(checkStep(e.steps[1], -6).errorType).toBe('sign');
    expect(checkStep(e.steps[1], 5).errorType).toBe('multiply');
    expect(checkStep(e.steps[2], 4).errorType).toBe('add');
    expect(checkStep(e.steps[2], null).errorType).toBe('empty');
  });

  it('membaca jawaban siswa', () => {
    expect(parseAnswer('−6')).toBe(-6);
    expect(parseAnswer(' 12.000 ')).toBe(12000);
    expect(parseAnswer('2,5')).toBe(2.5);
    expect(parseAnswer('abc')).toBeNull();
    expect(fmt(-1500)).toBe('−1.500');
  });
});

describe('core/relation', () => {
  const A = [1, 2, 3];
  const B = [3, 5, 7, 9];
  const pairs = [[1, 3], [2, 5], [3, 7]];

  it('range hanya anggota yang kena panah', () => {
    const info = analyze(A, B, pairs);
    expect(info.range).toEqual([3, 5, 7]);
    expect(info.isFunction).toBe(true);
  });

  it('bukan fungsi: anggota tanpa panah / dua panah', () => {
    expect(analyze(A, B, [[1, 3], [2, 5]]).violations[0]).toEqual({ type: 'no_image', x: 3 });
    const two = analyze(A, B, [...pairs, [1, 9]]);
    expect(two.isFunction).toBe(false);
    expect(explainFunction(two)).toMatch(/1 punya 2 panah/);
  });

  it('dua anggota kiri ke satu anggota kanan tetap fungsi', () => {
    expect(analyze(A, B, [[1, 3], [2, 3], [3, 3]]).isFunction).toBe(true);
  });

  it('cek kewajaran range ⊆ kodomain', () => {
    expect(checkRangeSubset([3, 5], B).ok).toBe(true);
    expect(checkRangeSubset([3, 4], B)).toEqual({ ok: false, outside: [4] });
  });

  it('mendiagnosis miskonsepsi kodomain = range (IL01)', () => {
    const info = analyze(A, B, pairs);
    expect(diagnoseRangeAnswer([7, 5, 3], info).type).toBe('correct');
    expect(diagnoseRangeAnswer([3, 5, 7, 9], info).type).toBe('codomain_as_range');
    expect(diagnoseRangeAnswer([1, 2, 3], info).type).toBe('domain_as_range');
    expect(diagnoseRangeAnswer([3, 5], info)).toEqual({ type: 'missing', values: [7] });
    expect(diagnoseRangeAnswer([3, 5, 7, 11], info)).toEqual({ type: 'extra', values: [11] });
  });
});

describe('core/relation comparePairs (soal gambar panah)', () => {
  const key = [[1, 2], [2, 3], [3, 4]];
  it('benar walau urutan panah berbeda', () => {
    expect(comparePairs([[3, 4], [1, 2], [2, 3]], key).type).toBe('correct');
  });
  it('kurang, lebih, dan terbalik', () => {
    expect(comparePairs([[1, 2]], key)).toEqual({ type: 'draw_missing', values: [[2, 3], [3, 4]] });
    expect(comparePairs([...key, [1, 3]], key)).toEqual({ type: 'draw_extra', values: [[1, 3]] });
    expect(comparePairs([[2, 1], [2, 3], [3, 4]], key).type).toBe('swapped_pair');
  });
  it('anggota teks dan angka tidak tertukar tipe', () => {
    expect(comparePairs([['Ani', 2]], [['Ani', 2]]).type).toBe('correct');
    expect(comparePairs([['Ani', '2']], [['Ani', 2]]).type).toBe('draw_extra');
  });
});

describe('core/notation', () => {
  it('menghitung anggota himpunan diskrit', () => {
    expect(enumerate('{x | -2 ≤ x ≤ 3, x ∈ Z}')).toEqual([-2, -1, 0, 1, 2, 3]);
    expect(enumerate('{x | 0 ≤ x ≤ 5, x ∈ bilangan cacah}')).toEqual([0, 1, 2, 3, 4, 5]);
    expect(enumerate('{x | 1 < x < 5, x ∈ bilangan asli}')).toEqual([2, 3, 4]);
    expect(enumerate('{x | x < 4, x ∈ N}')).toEqual([1, 2, 3]);
    expect(enumerate('{1, 2, 3}')).toEqual([1, 2, 3]);
    expect(enumerate('1, -2, 3')).toEqual([1, -2, 3]);
    expect(enumerate('{x | x < 5, x ∈ R}')).toBeNull();
  });

  it('menerjemahkan ke bahasa santai', () => {
    expect(toCasual('{x | −2 ≤ x ≤ 3, x ∈ Z}', glossary).sentence)
      .toBe('Kumpulan semua bilangan bulat x dari −2 sampai 3 (kedua ujungnya ikut), yaitu −2, −1, 0, 1, 2, 3.');
    expect(toCasual('{x | x < 5, x ∈ R}', glossary).sentence)
      .toBe('Kumpulan semua bilangan real x yang lebih kecil dari 5 (boleh semua angka, termasuk pecahan dan desimal).');
    expect(tokenize('{x | x < 5, x ∈ R}', glossary).map((t) => t.key))
      .toEqual(['set_braces', 'such_that', 'member_of', 'lt', 'reals']);
  });
});

describe('core/hints', () => {
  it('tidak menampilkan jawaban langkah pada level 1–2', () => {
    const [e] = evaluateSteps(parse('-3x + 2'), [-2]);
    const step = e.steps[1];
    for (const lvl of [1, 2]) expect(hintFor(step, lvl, { a: -3, x: -2 })).not.toMatch(/= 6\b/);
    expect(shouldOfferHint(1)).toBe(false);
    expect(shouldOfferHint(2)).toBe(true);
  });
});

import { needsWarmup, needsNotationSupport } from '../../src/core/adaptive/index.js';

describe('core/adaptive (jalur dari Cek Kesiapan)', () => {
  const res = (ok) => ({ done: true, results: { 'D0-VALUE-001': ok[0], 'D0-VALUE-002': ok[1], 'D0-VALUE-003': ok[2], 'D0-VALUE-004': ok[3], 'D0-SET-006': ok[4] } });
  it('pemanasan bila benar < 3 dari 4 soal bilangan negatif', () => {
    expect(needsWarmup(res([true, false, true, false, true]))).toBe(true);
    expect(needsWarmup(res([true, true, true, false, true]))).toBe(false);
    expect(needsWarmup(undefined)).toBe(false);
    expect(needsWarmup({ done: false })).toBe(false);
  });
  it('dukungan notasi bila soal notasi salah', () => {
    expect(needsNotationSupport(res([true, true, true, true, false]))).toBe(true);
    expect(needsNotationSupport(res([true, true, true, true, true]))).toBe(false);
  });
});
