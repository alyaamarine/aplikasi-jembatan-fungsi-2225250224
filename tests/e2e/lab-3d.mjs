/**
 * Uji asap (smoke test) semua scene 3D di Lab: dimuat, tombol langkah berfungsi, tanpa error JavaScript.
 * Jalankan: npx vite preview --port 4173   lalu   node tests/e2e/lab-3d.mjs
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://localhost:4173/';
const OUT = 'tests/e2e/shots';
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 360, height: 780 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
const checks = [];
const expect = (c, m) => { checks.push([c, m]); if (!c) console.log('  ✗', m); };

const scenes = [
  ['islands', /Bangun jembatan/, 3],
  ['machine', /Masukkan x/, 4],
  ['delivery', /Timbang paket/, 4],
];
for (const [tab, btn, n] of scenes) {
  await page.goto('about:blank');
  await page.goto(`${BASE}#lab/${tab}`);
  await page.waitForSelector('.scene3d canvas', { timeout: 15000 });
  for (let i = 0; i < n; i++) await page.getByRole('button', { name: btn }).click();
  await page.waitForTimeout(1500);
  const range = await page.locator('.sets .line').nth(2).innerText();
  expect(range.includes('{') && !range.includes('{}'), `${tab}: range terisi setelah ${n} langkah (${range.replace(/\s+/g, ' ')})`);
  await page.screenshot({ path: `${OUT}/lab-${tab}.png`, fullPage: true });
}

await page.goto('about:blank');
await page.goto(`${BASE}#lab/graph3d`);
await page.waitForSelector('.scene3d canvas', { timeout: 15000 });
await page.getByLabel('Tampilkan bayangan ke sumbu').check();
await page.getByLabel('Kemiringan bidang grafik').fill('30');
await page.waitForTimeout(500);
expect(await page.getByRole('button', { name: 'Ratakan (2D)' }).isVisible(), 'graph3d: tombol Ratakan muncul saat dimiringkan');
await page.screenshot({ path: `${OUT}/lab-graph3d.png`, fullPage: true });

await browser.close();
const real = errors.filter((e) => !/favicon/i.test(e));
expect(real.length === 0, `tidak ada error JavaScript (${real.join(' | ')})`);
const failed = checks.filter(([c]) => !c);
console.log(`${checks.length - failed.length}/${checks.length} pemeriksaan lolos`);
process.exit(failed.length ? 1 : 0);
