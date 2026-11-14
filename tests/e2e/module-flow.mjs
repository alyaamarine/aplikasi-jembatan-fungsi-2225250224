/**
 * Uji ujung-ke-ujung: mengerjakan SEMUA modul seperti siswa di layar HP (360×780) memakai Microsoft Edge.
 * Jalankan: npx vite preview --port 4173   lalu   npm run e2e
 * Sengaja membuat kesalahan khas (kodomain dianggap range, salah tanda, panah terbalik) untuk menguji umpan balik,
 * dan salah di Cek Kesiapan untuk menguji jalur pemanasan W0.
 */
import { chromium } from 'playwright-core';
import { readFileSync, mkdirSync, readdirSync } from 'node:fs';
import { parse, asLinear, fmt } from '../../src/core/math/index.js';

const BASE = process.env.BASE ?? 'http://localhost:4173/';
const OUT = process.env.SHOTS ?? 'tests/e2e/shots';
mkdirSync(OUT, { recursive: true });
const items = readdirSync('content/items').flatMap((f) => JSON.parse(readFileSync(`content/items/${f}`, 'utf8')));
const lab = (v) => (typeof v === 'number' ? fmt(v) : String(v));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const browser = await chromium.launch({ channel: 'msedge', headless: true });
const ctx = await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 });
const page = await ctx.newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });

let shot = 0;
const snap = async (name) => page.screenshot({ path: `${OUT}/${String(++shot).padStart(2, '0')}-${name}.png`, fullPage: true });
const checks = [];
const expect = (cond, msg) => { checks.push([cond, msg]); if (!cond) console.log('  ✗', msg); };

async function currentItem(moduleId) {
  const text = (await page.locator('.app-main .card p').first().innerText().catch(() => '')).replace(/\s+/g, ' ');
  // Cocokkan teks soal secara utuh: beberapa soal punya awalan kalimat yang sama (mis. M5-GRAPH-002 & 003).
  return items.find((i) => i.module === moduleId && text.trim() === i.prompt.replace(/\s+/g, ' ').trim());
}

async function solveStepper(item) {
  const { a, b } = asLinear(parse(item.given.formula));
  let first = true;
  for (const x of item.given.domain) {
    const vals = [a * x];
    if (b !== 0) vals.push(a * x + b);
    for (const v of vals) {
      const input = page.getByLabel('Jawabanmu');
      if (first && v !== 0 && a < 0) {
        await input.fill(String(-v));
        await page.getByRole('button', { name: 'Cek' }).click();
        const fb = await page.locator('.feedback').first().innerText();
        expect(/tanda/i.test(fb), `${item.id}: umpan balik salah tanda ("${fb}")`);
        await snap(`${item.id}-salah-tanda`);
      }
      first = false;
      await input.fill(String(v));
      await page.getByRole('button', { name: 'Cek' }).click();
      await page.getByRole('button', { name: 'Lanjut →' }).click();
    }
  }
}

const tapArrow = async (x, y) => {
  await page.getByRole('button', { name: `Anggota domain ${lab(x)}`, exact: true }).click();
  await page.getByRole('button', { name: new RegExp(`^Anggota kodomain ${esc(lab(y))},`) }).click();
};

async function answerItem(item, state, opts) {
  if (await page.getByLabel('Jawabanmu').count() && item.representation === 'formula') await solveStepper(item);

  if (item.ask === 'choice') {
    await page.getByRole('radio').nth(item.answer).click();
  } else if (item.ask === 'is_function') {
    await page.getByRole('radio', { name: item.answer ? 'Bukan fungsi' : 'Ya, fungsi' }).click();
    await page.getByRole('button', { name: 'Cek' }).click();
    expect(await page.locator('.feedback.retry').isVisible(), `${item.id}: jawaban fungsi/bukan yang salah ditolak`);
    await page.getByRole('radio', { name: item.answer ? 'Ya, fungsi' : 'Bukan fungsi' }).click();
  } else if (item.ask === 'value') {
    const wrongFirst = opts.wrongValues?.includes(item.id);
    if (wrongFirst) {
      await page.getByLabel('Jawabanmu').fill(String(-item.answer));
      await page.getByRole('button', { name: 'Cek' }).click();
      expect(/tanda/i.test(await page.locator('.feedback').first().innerText()), `${item.id}: salah tanda terdeteksi`);
    }
    await page.getByLabel('Jawabanmu').fill(String(item.answer));
  } else if (item.ask === 'draw') {
    if (!state.drawWrong) {
      const [x, y] = item.answer[0];
      if (typeof x === 'number' && typeof y === 'number' && item.given.domain.includes(y) && item.given.codomain.includes(x)) {
        await tapArrow(y, x);
      } else {
        await tapArrow(item.answer[0][0], item.answer[0][1]);
      }
      await page.getByRole('button', { name: 'Cek' }).click();
      expect(await page.locator('.feedback.retry').isVisible(), `${item.id}: panah kurang/salah ditolak`);
      await snap(`${item.id}-panah-kurang`);
      await page.getByRole('button', { name: 'Hapus semua panah' }).click();
      state.drawWrong = true;
    }
    for (const [x, y] of item.answer) await tapArrow(x, y);
  } else {
    const target = item.ask === 'range' && !state.rangeWrong && item.given.codomain ? item.given.codomain : item.answer;
    for (const v of target) await page.locator('.chip', { hasText: new RegExp(`^${esc(fmt(v))}$`) }).click();
    if (target !== item.answer) {
      await page.getByRole('button', { name: 'Cek' }).click();
      const fb = await page.locator('.feedback').first().innerText();
      expect(/kena panah|kuning/i.test(fb), `${item.id}: miskonsepsi kodomain=range terdeteksi ("${fb}")`);
      await page.getByRole('button', { name: /Butuh bantuan/ }).click();
      expect(await page.getByText('Bantuan 1:').isVisible(), `${item.id}: hint level 1 tampil`);
      await snap(`${item.id}-miskonsepsi`);
      state.rangeWrong = true;
      for (const v of item.given.codomain) if (!item.answer.includes(v)) await page.locator('.chip', { hasText: new RegExp(`^${esc(fmt(v))}$`) }).click();
    }
  }
  await page.getByRole('button', { name: 'Cek' }).click();
  expect(await page.locator('.feedback.ok').isVisible(), `${item.id}: jawaban benar diterima`);
  if (!state.shotTypes.has(item.representation + item.ask)) { state.shotTypes.add(item.representation + item.ask); await snap(`${item.id}`); }
  await page.getByRole('button', { name: 'Lanjut →' }).click();
}

async function runModule(id, opts = {}) {
  const mod = JSON.parse(readFileSync(`content/modules/${id}.json`, 'utf8'));
  await page.goto('about:blank');
  await page.goto(`${BASE}#modul/${id}`);
  await page.waitForSelector('.progress');
  const state = { rangeWrong: false, drawWrong: false, shotTypes: new Set() };
  const seen = new Set();
  let solved = 0;
  for (let guard = 0; guard < 150; guard++) {
    if (await page.locator('.card h2', { hasText: 'selesai' }).isVisible().catch(() => false)) break;
    const section = await page.locator('.app-main .small.muted').first().innerText();
    const isScale = (await page.locator('.scale').count()) > 0;
    if (isScale) {
      await page.getByRole('radio', { name: /^5/ }).click();
      await page.getByRole('button', { name: 'Simpan' }).click();
      continue;
    }
    if (/Pengantar|Contoh|Ringkasan/.test(section)) {
      const name = section.split('· ')[1];
      if (!seen.has(name)) { seen.add(name); await snap(`${id}-${name}`); }
      await page.getByRole('button', { name: 'Lanjut →' }).click();
      continue;
    }
    if (section.includes('Cek & jelaskan')) {
      const ex = mod.reflect.explain;
      const wrong = ex.options.findIndex((_, i) => i !== ex.correct);
      await page.getByRole('radio', { name: ex.options[wrong], exact: true }).click();
      expect(await page.getByRole('button', { name: 'Lanjut →' }).isDisabled(), `${id}: refleksi terkunci saat jawaban salah`);
      await page.getByRole('radio', { name: ex.options[ex.correct], exact: true }).click();
      await page.getByRole('button', { name: 'Lanjut →' }).click();
      continue;
    }
    const item = await currentItem(id);
    if (!item) { await snap(`${id}-tidak-dikenal`); throw new Error(`Soal tidak dikenali pada layar ${id}: ${section}`); }
    await answerItem(item, state, opts);
    solved++;
  }
  const expected = (mod.practice?.length ?? 0) + (mod.variation?.length ?? 0);
  expect(solved === expected, `${id}: ${solved}/${expected} soal dikerjakan`);
  expect(await page.locator('.card h2', { hasText: 'selesai' }).isVisible(), `${id}: modul selesai`);
  await snap(`${id}-selesai`);
}

async function openBelajar() {
  await page.goto('about:blank');
  await page.goto(`${BASE}#belajar`);
  await page.waitForSelector('text=PERTEMUAN 1');
}

const only = process.argv.slice(2);
if (!only.length || only.includes('D0')) {
  console.log('▶ D0 (sengaja salah di 2 soal bilangan negatif)');
  await openBelajar();
  expect(await page.getByRole('heading', { name: '🧭 Cek Kesiapan' }).isVisible(), 'kartu Cek Kesiapan tampil sebelum dikerjakan');
  await runModule('D0', { wrongValues: ['D0-VALUE-001', 'D0-VALUE-002'] });
  await openBelajar();
  expect(await page.getByRole('heading', { name: 'W0 · Pemanasan Bilangan Negatif' }).isVisible(), 'pemanasan W0 disarankan setelah Cek Kesiapan');
  await snap('belajar-setelah-D0');
}
for (const id of (only.length ? only.filter((m) => m !== 'D0') : ['W0', 'M1', 'M2', 'M3', 'M4', 'M5', 'M6'])) {
  console.log(`▶ ${id}`);
  await runModule(id);
}
if (!only.length) {
  await openBelajar();
  expect(await page.getByText('✓ Selesai').count() === 7, 'tujuh kartu berstatus Selesai (W0 + M1–M6)');
  await snap('belajar-akhir');
}

await browser.close();
const real = errors.filter((e) => !/favicon/i.test(e));
expect(real.length === 0, `tidak ada error JavaScript (${real.join(' | ')})`);
const failed = checks.filter(([c]) => !c);
console.log(`\n${checks.length - failed.length}/${checks.length} pemeriksaan lolos`);
process.exit(failed.length ? 1 : 0);
