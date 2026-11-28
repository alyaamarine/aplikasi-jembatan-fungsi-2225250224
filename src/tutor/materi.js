/**
 * Ruang lingkup materi aplikasi Jembatan Fungsi untuk mode "Tanya Kak Jembatan".
 * Tutor AI HANYA boleh membantu topik di bawah ini (sesuai content/ modul M1–M6, D0, W0, Kamus Notasi).
 * FAQ dipakai untuk mode tanpa internet (pencocokan kata kunci, tanpa AI).
 */

export const MATERI_RINGKAS = `
MATERI APLIKASI (Bab Relasi dan Fungsi, SMP kelas VIII) — hanya topik ini yang boleh dibantu:
- Cek Kesiapan (D0) & Pemanasan Bilangan Negatif (W0): operasi tanda pada perkalian/penjumlahan bilangan bulat (negatif × negatif = positif, dll.).
- M1 Apa itu Relasi?: relasi = aturan yang memasangkan anggota himpunan A ke himpunan B; disajikan sebagai diagram panah, himpunan pasangan berurutan (x, y), dan diagram Kartesius.
- M2 Fungsi atau Bukan?: fungsi (pemetaan) = relasi yang memasangkan SETIAP anggota domain dengan TEPAT SATU anggota kodomain. Bukan fungsi bila ada anggota domain tanpa pasangan atau punya dua pasangan. Dua anggota domain boleh berpasangan dengan anggota kodomain yang sama.
- M3 Domain, Kodomain, Range: domain (daerah asal, warna BIRU) = himpunan asal; kodomain (daerah kawan, warna KUNING) = himpunan tujuan; range (daerah hasil, warna HIJAU) = anggota kodomain yang KENA PANAH, sehingga range ⊆ kodomain. Kesalahan umum: menganggap seluruh kodomain sebagai range.
- M4 Dari Rumus ke Diagram: rumus fungsi f(x) = ax + b; nilai fungsi dihitung dengan substitusi bertahap (ganti x, kalikan dulu, lalu jumlahkan), termasuk bilangan negatif; mencari x jika f(x) diketahui (operasi kebalikan).
- M5 Membaca Grafik: pada diagram Kartesius domain dibaca di sumbu-X, range di sumbu-Y; grafik titik vs garis.
- M6 Fungsi di Sekitar Kita: memodelkan soal cerita menjadi fungsi (menentukan variabel, rumus), menafsirkan hasil, menilai kewajaran (mis. nilai negatif yang tidak masuk akal), domain–range yang masuk akal dalam konteks.
- Notasi (Kamus): { } himpunan, ∈ anggota dari, ∉ bukan anggota, < > ≤ ≥, f: A → B, f(x), (x, y) pasangan berurutan, bilangan asli/cacah/bulat.
- Literasi matematika (Reasoning, Formulating, Employing, Interpreting) pada konteks relasi & fungsi.
- Cara memakai fitur aplikasi: modul, Lab (Kanvas Panah, Dua Pulau 3D, Mesin Fungsi 3D, Rumus → Diagram, Grafik Berlapis 3D, Loket Ekspedisi 3D), Kamus, tombol bantuan.
DI LUAR MATERI (tolak dengan sopan): pelajaran lain, topik matematika lain (mis. fungsi kuadrat, trigonometri, statistik, geometri), berita, hiburan, curhat pribadi, tugas sekolah di luar bab ini, pembuatan teks/esai, kode program, dan permintaan data pribadi.
`.trim();

export const SARAN_PERTANYAAN = [
  'Apa beda kodomain dan range?',
  'Kapan sebuah relasi disebut fungsi?',
  'Bagaimana menghitung f(−3) jika f(x) = 2x + 5?',
  'Bagaimana membaca domain dan range dari grafik?',
  'Apa arti simbol ∈?',
];

/** FAQ luring: [kata kunci (semua harus ada salah satu dari tiap grup), jawaban, saran modul]. */
const FAQ = [
  [[['kodomain', 'daerah kawan'], ['range', 'daerah hasil']],
    'Kodomain (kuning) adalah SEMUA anggota himpunan tujuan. Range (hijau) hanya anggota kodomain yang KENA PANAH. Jadi range selalu bagian dari kodomain. Coba: kalau B = {2, 4, 6, 8} dan panah hanya menuju 2, 4, 6, apa range-nya?', 'M3'],
  [[['fungsi', 'pemetaan'], ['relasi', 'syarat', 'disebut', 'bukan']],
    'Relasi disebut fungsi jika SETIAP anggota domain punya TEPAT SATU pasangan di kodomain. Tidak boleh ada yang tanpa panah, dan tidak boleh ada yang punya dua panah. Boleh dua anggota domain menuju anggota kodomain yang sama. Coba periksa satu per satu anggota domain pada soalmu.', 'M2'],
  [[['domain', 'daerah asal']],
    'Domain (biru) adalah himpunan asal, yaitu anggota yang menjadi pangkal panah atau nilai x yang dimasukkan ke rumus. Pada grafik, domain dibaca di sumbu-X.', 'M3'],
  [[['range', 'daerah hasil']],
    'Range (hijau) adalah himpunan hasil: anggota kodomain yang kena panah, atau semua nilai f(x) yang muncul. Pada grafik, range dibaca di sumbu-Y.', 'M3'],
  [[['kodomain', 'daerah kawan']],
    'Kodomain (kuning) adalah himpunan tujuan, yaitu semua anggota yang MUNGKIN dipasangkan, termasuk yang tidak kena panah.', 'M3'],
  [[['relasi']],
    'Relasi adalah aturan yang memasangkan anggota himpunan A dengan anggota himpunan B. Relasi bisa disajikan dengan diagram panah, pasangan berurutan (x, y), atau diagram Kartesius.', 'M1'],
  [[['pasangan berurutan', '(x, y)', '(x,y)']],
    'Pasangan berurutan (x, y) ditulis dengan anggota domain di depan dan pasangannya di belakang. Urutannya penting: (1, 2) tidak sama dengan (2, 1).', 'M1'],
  [[['grafik', 'kartesius', 'sumbu', 'koordinat']],
    'Pada diagram Kartesius, setiap titik (x, y) adalah satu pasangan. Domain dibaca di sumbu-X (mendatar), range dibaca di sumbu-Y (tegak).', 'M5'],
  [[['negatif', 'minus', 'tanda']],
    'Ingat aturan tanda perkalian: positif × positif = positif, negatif × negatif = positif, positif × negatif = negatif. Contoh: 2 × (−3) = −6, lalu −6 + 5 = −1. Kerjakan perkalian dulu, baru penjumlahan.', 'W0'],
  [[['f(x)', 'rumus', 'substitusi', 'hitung', 'nilai fungsi']],
    'Untuk menghitung f(a): (1) ganti x dengan a, (2) kerjakan perkalian dulu, (3) baru penjumlahan atau pengurangan. Contoh f(x) = 2x + 5, f(3) = 2 × 3 + 5 = 6 + 5 = 11. Coba hitung sendiri untuk soalmu, satu langkah dulu.', 'M4'],
  [[['∈', 'anggota', 'notasi', 'simbol', 'lambang', '≤', '≥', '{']],
    'Simbol ∈ berarti "anggota dari" (termasuk di dalam), ∉ berarti "bukan anggota". { } berarti himpunan (kumpulan). ≤ berarti "kurang dari atau sama dengan". Buka tab Kamus untuk simbol lainnya.', 'Kamus'],
  [[['soal cerita', 'model', 'cerita', 'konteks']],
    'Untuk soal cerita: (1) tulis yang diketahui dan ditanya, (2) tentukan x dan f(x), (3) susun rumus, (4) hitung bertahap, (5) tulis kesimpulan dan cek apakah masuk akal.', 'M6'],
];

const MATH_HINTS = ['fungsi', 'relasi', 'domain', 'kodomain', 'range', 'himpunan', 'grafik', 'rumus', 'f(x)', 'panah', 'pasangan', 'negatif', 'soal', 'x', 'anggota', 'sumbu'];

/** Jawaban luring sederhana. @returns {{pesan:string, sesuai:boolean, saran:string}} */
export function localAnswer(question) {
  const q = ` ${question.toLowerCase()} `;
  for (const [groups, pesan, saran] of FAQ) {
    if (groups.every((g) => g.some((k) => q.includes(k)))) return { pesan, sesuai: true, saran };
  }
  const onTopic = MATH_HINTS.some((k) => q.includes(k));
  return onTopic
    ? { pesan: 'Tanpa internet aku hanya bisa menjawab pertanyaan dasar. Coba gunakan kata kunci seperti "kodomain", "range", "fungsi", "grafik", "negatif", atau "f(x)", atau buka modul yang sesuai di tab Belajar.', sesuai: true, saran: '' }
    : { pesan: 'Maaf, aku hanya bisa membantu materi Relasi dan Fungsi di aplikasi ini (relasi, fungsi, domain, kodomain, range, rumus, grafik, dan notasi). Ada yang ingin kamu tanyakan tentang materi itu?', sesuai: false, saran: '' };
}
