/** Uji ujung-ke-ujung tab Tutor (server AI ditiru: tidak terjangkau → mode terpandu; lalu AI tiruan). */
import { chromium } from 'playwright-core';

const URL = process.env.APP_URL || 'http://localhost:4173/';
const OUT = process.argv[2];
let pass = 0, fail = 0;
const check = (name, ok) => { ok ? pass++ : fail++; console.log(`${ok ? '✓' : '✗'} ${name}`); };

const b = await chromium.launch({ channel: 'msedge', headless: true });
const ctx = await b.newContext({ viewport: { width: 360, height: 760 }, deviceScaleFactor: 2 });
const p = await ctx.newPage();
const errors = [];
p.on('pageerror', (e) => errors.push(e.message));

// 1) AI tidak terjangkau → mode terpandu
await p.route('**/api/tutor', (r) => r.fulfill({ status: 503, contentType: 'application/json', body: '{"error":"belum dikonfigurasi"}' }));
await p.goto(URL);
await p.getByRole('button', { name: /Tutor/ }).click();
check('pemberitahuan privasi tampil', await p.getByText('Jangan menulis nama').isVisible());
await p.getByRole('button', { name: 'Saya mengerti' }).click();
check('4 soal + soal sendiri', (await p.getByRole('button', { name: 'Mulai →' }).count()) === 4);
await p.getByRole('button', { name: 'Mulai →' }).nth(1).click();
await p.getByText('Mode terpandu').waitFor();
check('pembuka langkah 1', await p.getByText('Informasi apa saja yang diketahui').first().isVisible());
await p.getByRole('button', { name: /Beri petunjuk/ }).click();
check('petunjuk tingkat 1', await p.getByText('Petunjuk 1:').isVisible());
await p.getByLabel('Tulis jawaban atau pertanyaanmu').fill('Diketahui 15.000, 3.000 per GB, 8 GB');
await p.getByRole('button', { name: 'Kirim' }).click();
check('tanggapan meminta bukti', await p.getByText('bagaimana kamu tahu').waitFor({ timeout: 5000 }).then(() => true, () => false));
await p.getByRole('button', { name: 'Lanjut →' }).click();
check('pindah ke langkah 2 (label variabel)', await p.getByText('Beri nama variabelnya').isVisible());
if (OUT) await p.screenshot({ path: `${OUT}/tutor-offline.png`, fullPage: true });

// 2) AI tiruan → mode AI dengan metadata RMT
await p.unroute('**/api/tutor');
let lastBody;
await p.route('**/api/tutor', async (r) => {
  lastBody = JSON.parse(r.request().postData());
  await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: { pesan: 'Coba bandingkan setiap usulan dengan syarat fungsi. Apa syaratnya?', langkah: 3, fase: 2, fungsi_kognitif: 'Membandingkan', alat: 'Syarat fungsi', status: 'bertanya' } }) });
});
await p.getByRole('button', { name: '← Pilih soal' }).click();
await p.getByRole('button', { name: 'Mulai →' }).first().click();
await p.getByText('Tutor AI', { exact: false }).first().waitFor();
await p.getByText('syarat fungsi. Apa syaratnya').waitFor();
check('label fungsi kognitif tampil', await p.getByText('🧠 Membandingkan').isVisible());
check('permintaan tanpa kode siswa', !JSON.stringify(lastBody).includes('studentCode') && lastBody.problemId === 'T1');
await p.getByRole('button', { name: '😵 Bingung' }).click();
await p.waitForTimeout(300);
check('sinyal beban kognitif dikirim', lastBody.signal === 'bingung');
await p.getByRole('button', { name: /Beri petunjuk/ }).click();
await p.waitForTimeout(300);
check('tingkat bantuan dikirim', lastBody.helpLevel === 1);
if (OUT) await p.screenshot({ path: `${OUT}/tutor-ai.png`, fullPage: true });

// 3) Tanya Kak Jembatan (tanya-jawab bebas, AI tiruan)
await p.unroute('**/api/tutor');
await p.route('**/api/tutor', async (r) => {
  lastBody = JSON.parse(r.request().postData());
  const off = /presiden/i.test(lastBody.messages.at(-1).text);
  await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: off
    ? { pesan: 'Maaf, aku hanya membantu materi Relasi dan Fungsi.', sesuai: false, saran: '' }
    : { pesan: 'Range adalah anggota kodomain yang kena panah. Apa contohnya?', sesuai: true, saran: 'M3' } }) });
});
await p.getByRole('button', { name: '← Pilih soal' }).click();
await p.getByRole('button', { name: 'Mulai bertanya →' }).click();
await p.getByRole('button', { name: 'Apa beda kodomain dan range?' }).click();
await p.getByText('kena panah. Apa contohnya').waitFor();
check('tanya-jawab: jawaban AI tampil + saran modul', await p.getByText('Lihat juga: modul M3').isVisible());
check('tanya-jawab: mode "tanya" tanpa kode siswa', lastBody.mode === 'tanya' && !JSON.stringify(lastBody).includes('studentCode') && lastBody.messages.length === 1);
await p.getByLabel('Tulis pertanyaanmu').fill('Siapa presiden pertama?');
await p.getByLabel('Tulis pertanyaanmu').press('Enter');
await p.getByText('hanya membantu materi Relasi dan Fungsi').waitFor();
check('tanya-jawab: Enter mengirim & riwayat dikirim', lastBody.messages.length === 3);
if (OUT) await p.screenshot({ path: `${OUT}/tanya.png`, fullPage: true });

// 4) AI tidak terjangkau → jawaban dasar luring
await p.unroute('**/api/tutor');
await p.route('**/api/tutor', (r) => r.fulfill({ status: 429, contentType: 'application/json', body: '{"error":"ramai"}' }));
await p.getByLabel('Tulis pertanyaanmu').fill('kapan relasi disebut fungsi?');
await p.getByRole('button', { name: 'Kirim' }).click();
await p.getByText('sedang ramai').waitFor();
check('luring: jawaban dasar + pesan ramai', await p.getByText('TEPAT SATU pasangan').isVisible());

// 5) Tombol 🤖 Tanya di dalam soal modul
await p.unroute('**/api/tutor');
await p.route('**/api/tutor', async (r) => {
  lastBody = JSON.parse(r.request().postData());
  await r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ reply: { pesan: 'Angka mana di B yang kena panah?', sesuai: true, saran: '' } }) });
});
await p.goto(URL + '#modul/M3'); await p.reload();
for (let i = 0; i < 12 && !(await p.getByRole('button', { name: '🤖 Tanya' }).isVisible()); i++) {
  const next = p.getByRole('button', { name: /Lanjut|Mulai|Coba/ }).first();
  if (await next.isVisible()) await next.click(); else break;
  await p.waitForTimeout(200);
}
const askBtn = p.getByRole('button', { name: '🤖 Tanya' });
if (await askBtn.isVisible()) {
  await askBtn.click();
  await p.getByLabel('Tulis pertanyaanmu').fill('aku bingung');
  await p.getByRole('button', { name: 'Kirim' }).click();
  await p.getByText('Angka mana di B yang kena panah').waitFor();
  check('tanya dari soal: itemId soal ikut dikirim', typeof lastBody.itemId === 'string' && lastBody.itemId.startsWith('M3'));
  if (OUT) await p.screenshot({ path: `${OUT}/tanya-soal.png` });
  await p.getByRole('button', { name: 'Tutup tanya-jawab' }).click();
  check('tanya dari soal: bisa ditutup', !(await p.getByRole('dialog').isVisible()));
} else {
  check('tombol 🤖 Tanya ditemukan di soal modul', false);
}

check('tanpa error JS', errors.length === 0);
console.log(`${pass}/${pass + fail} pemeriksaan lolos`);
await b.close();
process.exit(fail ? 1 : 0);
