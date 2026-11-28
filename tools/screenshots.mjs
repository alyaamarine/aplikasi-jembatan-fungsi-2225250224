/**
 * Ambil tangkapan layar aplikasi untuk panduan guru & panduan instalasi.
 * Jalankan: npx vite preview --port 4173   lalu   node tools/screenshots.mjs <folder-keluaran>
 */
import { chromium } from 'playwright-core';
import { mkdirSync } from 'node:fs';

const BASE = process.env.BASE ?? 'http://localhost:4173/';
const OUT = process.argv[2] ?? 'tests/e2e/shots/panduan';
mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 360, height: 720 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 })).newPage();
const shot = (name, full = false) => page.screenshot({ path: `${OUT}/${name}.png`, fullPage: full });
const go = async (hash) => { await page.goto('about:blank'); await page.goto(`${BASE}#${hash}`); await page.waitForTimeout(600); };

// 1. Layar pertama (belum ada kode siswa)
await go('belajar');
await shot('01-beranda-awal');

// 2. Mengisi kode siswa
await go('saya');
await page.getByLabel('Kode dari guru (bukan nama)').fill('S-8G-014');
await shot('02-kode-siswa');

// 3. Mode Guru: buat PIN, buka modul pertemuan 1, centang persetujuan
await page.getByLabel(/Buat PIN guru/).fill('2468');
await page.getByRole('button', { name: 'Buat PIN' }).click();
await page.getByText('P1 · M1 Apa itu Relasi?').click();
await page.getByText('P1 · M2 Fungsi atau Bukan?').click();
await page.getByText('Orang tua sudah menyetujui').click();
await page.locator('h2', { hasText: 'Mode Guru' }).scrollIntoViewIfNeeded();
await shot('03-mode-guru', true);

// 4. Daftar modul dengan Mode Kelas (M3–M6 terkunci)
await go('belajar');
await page.getByText('PERTEMUAN 2').scrollIntoViewIfNeeded();
await shot('04-modul-terkunci');

// 5. Halaman modul (pengantar) & soal
await go('modul/M3');
await shot('05-modul-pengantar');
for (let i = 0; i < 7; i++) await page.getByRole('button', { name: 'Lanjut →' }).click();
await page.waitForTimeout(300);
await shot('06-soal');
await page.getByRole('button', { name: /Butuh bantuan/ }).click();
await shot('07-bantuan');

// 6. Lab 3D
await go('lab/machine');
await page.waitForSelector('.scene3d canvas', { timeout: 15000 });
await page.getByRole('button', { name: /Masukkan x/ }).click();
await page.waitForTimeout(2000);
await shot('08-lab-3d');

// 7. Pengaturan (3D mati, ukuran huruf)
await go('saya');
await page.locator('h2', { hasText: 'Pengaturan' }).scrollIntoViewIfNeeded();
await shot('09-pengaturan');

// 8. Tutor AI: daftar soal & contoh percakapan (balasan AI ditiru agar tangkapan layar stabil)
await page.route('**/api/tutor', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: {
  pesan: 'Halo! Hari ini kita akan memeriksa usulan jadwal piket. Sebelum memilih, apa sebenarnya yang ditanyakan soal ini? Himpunan mana yang menjadi domain?',
  langkah: 1, fase: 1, fungsi_kognitif: 'Mendefinisikan masalah', alat: 'Bahasa matematika', status: 'bertanya' } }) }));
await go('tutor');
const ok = page.getByRole('button', { name: 'Saya mengerti' });
if (await ok.isVisible()) await ok.click();
await page.waitForTimeout(300);
await shot('10-tutor-daftar');
await page.getByRole('button', { name: 'Mulai →' }).first().click();
await page.getByText('Mendefinisikan masalah').first().waitFor();
await page.getByRole('button', { name: 'Sembunyikan' }).click();
await page.waitForTimeout(400);
await shot('11-tutor-percakapan');

// 9. Tanya Kak Jembatan (tanya-jawab bebas, balasan ditiru)
await page.unroute('**/api/tutor');
await page.route('**/api/tutor', (r) => r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: {
  pesan: 'Kodomain adalah SEMUA anggota himpunan kanan (kuning). Range hanya anggota kodomain yang KENA PANAH (hijau). Contoh: A = {1, 2}, B = {3, 4, 5}, panah 1→3 dan 2→4. Coba tebak: apa range-nya?',
  sesuai: true, saran: 'M3' } }) }));
await page.getByRole('button', { name: '← Pilih soal' }).click();
await page.getByRole('button', { name: 'Mulai bertanya →' }).click();
await page.getByRole('button', { name: 'Apa beda kodomain dan range?' }).click();
await page.getByText('Lihat juga: modul M3').waitFor();
await page.waitForTimeout(300);
await shot('12-tutor-tanya');

await browser.close();
console.log(`Tangkapan layar disimpan di ${OUT}`);
