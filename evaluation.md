# Evaluation — Rencana Evaluasi Jembatan Fungsi

> Tahap Implement & Evaluate (ADDIE) · Draf 0.1 · 🔍 = perlu keputusan peneliti/dosen

## 1. Pertanyaan penelitian

| Kode | Pertanyaan | Kualitas produk |
|---|---|---|
| RQ1 | Bagaimana kevalidan aplikasi Jembatan Fungsi menurut ahli materi dan ahli media? | Valid |
| RQ2 | Bagaimana kepraktisan aplikasi menurut siswa dan guru? | Praktis |
| RQ3 | Bagaimana peningkatan literasi matematika siswa setelah menggunakan aplikasi? | Efektif |
| RQ4 | Bagaimana beban kognitif yang dirasakan siswa selama menggunakan aplikasi? | Efektif (pendukung) |

## 2. Alur evaluasi formatif & sumatif

```
Validasi ahli (RQ1) → revisi
   ↓
Uji one-to-one (2–3 siswa, think-aloud) → revisi
   ↓
Uji kelompok kecil (6–9 siswa, 1 pertemuan) → revisi
   ↓
Uji lapangan: pre-test → 3 pertemuan → post-test (RQ2, RQ3, RQ4)
```

| Tahap | Subjek | Fokus | Data |
|---|---|---|---|
| Validasi ahli | 2–3 ahli materi, 2–3 ahli media 🔍 | Kesesuaian materi, CLT, tampilan, bahasa | Lembar validasi skala 1–5 |
| One-to-one | 2–3 siswa kelas VIII, kemampuan beragam | Keterbacaan, kebingungan navigasi, bug | Catatan observasi, rekaman layar (dengan izin) |
| Kelompok kecil | 6–9 siswa | Kelancaran alur 1 pertemuan, perangkat beragam | Angket singkat, log aplikasi |
| Lapangan | 1 kelas VIII (±30 siswa) 🔍 | Efektivitas & kepraktisan | Pre/post-test, log, skala beban, angket |

**Desain uji lapangan:** *one-group pretest–posttest* (default). Bila tersedia kelas pembanding, dapat menggunakan desain kuasi-eksperimen 🔍.

## 3. Instrumen

| Instrumen | Untuk | Sumber / status |
|---|---|---|
| Tes literasi matematika (pre & post paralel, 4 butir uraian, skor maks. 24) | RQ3 | [instrumen/Kisi-Kisi Soal Mathematical Literacy - Relasi dan Fungsi.docx](instrumen/) ✅ draf |
| Skala beban kognitif Paas (1 butir, 1–9), di akhir tiap modul dalam aplikasi | RQ4 | [content.md §9](content.md) 🔍 |
| Angket kepraktisan siswa (17 butir, skala 1–4) | RQ2 | [instrumen/Angket Kepraktisan Siswa - Jembatan Fungsi.docx](instrumen/) ✅ draf |
| Angket kepraktisan guru (14 butir, skala 1–4) | RQ2 | [instrumen/Angket Kepraktisan Guru - Jembatan Fungsi.docx](instrumen/) ✅ draf |
| Lembar validasi ahli materi (22 butir, skala 1–4) | RQ1 | [instrumen/Lembar Validasi Ahli Materi - Jembatan Fungsi.docx](instrumen/) ✅ draf |
| Lembar validasi ahli media (22 butir, skala 1–4) | RQ1 | [instrumen/Lembar Validasi Ahli Media - Jembatan Fungsi.docx](instrumen/) ✅ draf |
| Log aplikasi (ekspor CSV) | RQ3, RQ4 pendukung | [api.md §4](api.md) |

### Aspek lembar validasi (usulan)

- **Ahli materi:** kesesuaian dengan CP/TP; kebenaran konsep domain/kodomain/range; urutan representasi; ketepatan terjemahan bahasa santai; kualitas soal literasi; kualitas hint.
- **Ahli media:** keterbacaan tampilan; konsistensi warna fungsional; navigasi; minimnya distraksi (prinsip CLT); fungsi interaktif; ilustrasi 3D yang mendukung (bukan mengganggu); kinerja di HP.

## 4. Teknik analisis

### 4.1 Kevalidan (RQ1): Aiken's V

V = Σs / [n(c − 1)], dengan s = r − lo, n = jumlah ahli, c = jumlah kategori skala.

Batas valid diambil dari **tabel Aiken (1985)** sesuai jumlah ahli dan jumlah kategori skala 🔍 (cek di sumber aslinya; dasbor Python meminta Anda memasukkan batas ini, tidak mengarangnya). Untuk jumlah ahli yang sedikit, laporkan juga sebagai deskripsi kesepakatan, sesuai catatan laporan wawancara §I.

### 4.2 Kepraktisan (RQ2)

Persentase = (skor diperoleh / skor maksimum) × 100%.

| Persentase | Kategori |
|---|---|
| 81–100% | Sangat praktis |
| 61–80% | Praktis |
| 41–60% | Cukup praktis |
| ≤ 40% | Kurang praktis |

🔍 Sesuaikan dengan acuan yang dipakai dosen.

### 4.3 Efektivitas literasi matematika (RQ3): N-gain

g = (post − pre) / (24 − pre)

| g | Kategori (Hake) |
|---|---|
| g ≥ 0,7 | Tinggi |
| 0,3 ≤ g < 0,7 | Sedang |
| g < 0,3 | Rendah |

- Analisis **per indikator** (Reasoning, Formulating, Employing, Interpreting; skor maks. 6 per indikator), sesuai struktur konstruk kisi-kisi.
- Uji beda pre–post: uji-t berpasangan bila data normal (Shapiro–Wilk); bila tidak normal, Wilcoxon.
- Sebelum dipakai, tes diuji coba pada kelas lain untuk validitas butir dan reliabilitas (Cronbach's α untuk soal uraian) 🔍.
- **Penskoran:** 2 penilai menilai ±20% lembar jawaban secara independen, lalu kesepakatan dihitung. Gunakan prinsip skor parsial (*follow-through*) sesuai pedoman.

### 4.4 Beban kognitif (RQ4)

- Rata-rata dan sebaran skala Paas per modul. Harapannya ≤ 5 (sedang), terutama M4 dan M5 yang paling berat menurut wawancara.
- Bandingkan modul dengan beban tertinggi terhadap data log (hint dan kesalahan) untuk menemukan bagian yang perlu direvisi.

### 4.5 Indikator dari log aplikasi

| Indikator | Cara hitung dari CSV | Kaitan temuan wawancara |
|---|---|---|
| Miskonsepsi kodomain = range | % `diagnoseRangeAnswer = codomain_as_range` per sesi; harapannya turun dari M3 ke M6 | IL01 |
| Kesalahan tanda negatif | Jumlah `errorType = sign` per butir M4 | IL03, IL05 |
| Kemandirian (*fading*) | % butir selesai tanpa hint level 3; harapannya naik | GL03 |
| Penggunaan Kamus Notasi | Jumlah `notation_open` per siswa | EL01 |
| Waktu per butir | Median `durationMs` | EL3 (pacing) |
| Pemakaian 3D | `scene3d_open`, `scene3d_step` | F13 |

> Log adalah data **pendukung**, bukan pengganti tes. Jangan menyimpulkan beban kognitif hanya dari waktu pengerjaan.

## 5. Kriteria keberhasilan produk

| Aspek | Target |
|---|---|
| Valid | V setiap aspek memenuhi batas tabel Aiken |
| Praktis | Rata-rata ≥ 61% (praktis) dari siswa dan guru |
| Efektif | Rata-rata N-gain ≥ 0,3 (sedang) dan perbedaan pre–post signifikan |
| Beban kognitif | Rata-rata skala Paas tiap modul ≤ 5 |

## 6. Jadwal (contoh) 🔍

| Minggu | Kegiatan |
|---|---|
| 1–2 | Validasi ahli + revisi |
| 3 | One-to-one + revisi |
| 4 | Kelompok kecil + revisi + uji coba tes di kelas lain |
| 5 | Pre-test |
| 5–7 | Pertemuan 1–3 |
| 7 | Post-test + angket kepraktisan |
| 8 | Analisis & laporan |

## 7. Etika

Persetujuan sekolah, orang tua, dan siswa; data hanya dengan kode siswa. Lihat [privacy.md](privacy.md).
