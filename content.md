# Content — Spesifikasi Materi Jembatan Fungsi

> Isi pembelajaran yang **wajib diikuti** saat membuat `content/*.json`. AI coding agent tidak boleh mengarang materi di luar dokumen ini.
> Status: draf 0.1 · menunggu validasi ahli materi · 🔍 = perlu dicek peneliti

## 1. Rujukan kurikulum

| Komponen | Isi |
|---|---|
| Kurikulum | Kurikulum Merdeka, Fase D, Kelas VIII |
| Elemen | Aljabar: relasi dan fungsi |
| Capaian (parafrase) 🔍 | Peserta didik dapat memahami relasi dan fungsi (domain, kodomain, range) dan menyajikannya dalam bentuk diagram panah, tabel, himpunan pasangan berurutan, dan grafik |
| Buku rujukan 🔍 | Buku paket matematika kelas VIII yang dipakai sekolah mitra. Sesuaikan istilah: "daerah asal/kawan/hasil" |
| Prasyarat | Himpunan dan notasinya, operasi bilangan bulat (terutama negatif), substitusi bentuk aljabar sederhana, koordinat Kartesius |

## 2. Peta modul & tujuan pembelajaran

Satu pertemuan = 2 × 40 menit = 2 modul (keputusan D10). Waktu per modul ±35 menit, sisanya untuk pembukaan/penutup oleh guru.

| Pert. | Modul | Tujuan pembelajaran (TP) | Representasi utama | Fitur | 3D |
|---|---|---|---|---|---|
| 1 | **M1 Apa itu Relasi?** | TP1.1 Menjelaskan relasi sebagai aturan yang memasangkan anggota dua himpunan · TP1.2 Menyajikan relasi dalam diagram panah, pasangan berurutan, dan diagram Kartesius | Diagram panah → pasangan berurutan | F1, F4 | Dua Pulau |
| 1 | **M2 Fungsi atau Bukan?** | TP2.1 Menentukan apakah suatu relasi merupakan fungsi beserta alasannya · TP2.2 Memberi contoh fungsi dan bukan fungsi dari kehidupan sehari-hari | Diagram panah, pasangan berurutan | F1, F8, F9 | Dua Pulau |
| 2 | **M3 Domain, Kodomain, Range** | TP3.1 Menentukan domain, kodomain, dan range dari diagram panah dan pasangan berurutan · TP3.2 Menjelaskan perbedaan kodomain dan range | Diagram panah → pasangan berurutan → tabel | F1, F6, F8, F9 | Mesin Fungsi |
| 2 | **M4 Dari Rumus ke Diagram** | TP4.1 Menghitung nilai fungsi f(x) = ax + b untuk setiap anggota domain, termasuk bilangan negatif · TP4.2 Menyajikan hasilnya sebagai tabel, pasangan berurutan, dan diagram panah, lalu menentukan range | Rumus → tabel → diagram panah | F2, F3, F10, F4 | Mesin Fungsi |
| 3 | **M5 Membaca Grafik** | TP5.1 Menentukan domain dan range dari grafik titik-titik · TP5.2 (Pengayaan) Menentukan batas domain dan range dari grafik garis pada interval | Grafik ↔ tabel ↔ diagram panah | F5, F4 | Grafik berlapis (Lab) |
| 3 | **M6 Fungsi di Sekitar Kita** | TP6.1 Memodelkan situasi nyata sebagai fungsi · TP6.2 Menafsirkan range dalam konteks dan menilai kewajaran kesimpulan | Soal cerita → semua representasi | F7, F12, F8, F9 | Adegan Konteks |

**Pemanasan (W0, otomatis bila diagnostik rendah):** "Bilangan Negatif Kilat". Perkalian dan penjumlahan bilangan bulat negatif, 6 butir, ±7 menit, dikerjakan sebelum M4.

## 3. Struktur setiap modul

Mengikuti alur di [prd.md §8](prd.md):

| Bagian | Isi | Panjang |
|---|---|---|
| A. Pengantar | Konteks dekat siswa + konsep inti dalam bahasa santai | ≤ 3 layar, ≤ 60 kata/layar |
| B. Contoh terbimbing | 1–2 *worked example* langkah demi langkah | Siswa menekan "Lanjut" tiap langkah |
| C. Coba sendiri | Latihan dengan hint (lihat §6) | 6 butir |
| D. Cek & Jelaskan | 1 prompt cek kewajaran (F8) + 1 prompt "Jelaskan ke Teman" (F9) | 2 layar |
| E. Variasi konteks | Soal literasi (struktur sama, cerita berbeda) | 2 butir |
| F. Ringkasan | 3 poin + skala beban kognitif (§9) | 2 layar |

## 4. Rincian per modul

### M1 Apa itu Relasi?

- **Pengantar:** "Di kelasmu ada daftar siswa dan daftar ekskul. Setiap siswa memilih ekskul. Hubungan 'memilih ekskul' itu disebut **relasi**."
- **Contoh terbimbing:** A = {Ani, Budi, Cici}, B = {Pramuka, PMR, Futsal}, relasi "memilih ekskul" disajikan dalam (1) diagram panah, (2) pasangan berurutan {(Ani, PMR), …}, (3) diagram Kartesius.
- **Latihan:** membuat panah dari kalimat; mengubah diagram panah ke pasangan berurutan dan sebaliknya; relasi bilangan "faktor dari", "kurang dari", "setengah dari".
- **Miskonsepsi sasaran:** urutan dalam pasangan (x, y) tertukar.
- **Kalimat kunci:** "Di pasangan (x, y), angka **depan** dari himpunan kiri dan angka **belakang** dari himpunan kanan." (diambil dari strategi S01 di GL04)

### M2 Fungsi atau Bukan?

- **Pengantar:** "Fungsi itu relasi yang tertib: **setiap** anggota kiri punya **tepat satu** panah."
- **Contoh terbimbing:** 3 diagram, yaitu fungsi, bukan fungsi (anggota tanpa panah), dan bukan fungsi (anggota dengan 2 panah).
- **Latihan:** menentukan fungsi atau bukan beserta alasan; memperbaiki relasi agar menjadi fungsi (geser panah di kanvas).
- **Miskonsepsi sasaran:** "dua anggota kiri menuju satu anggota kanan berarti bukan fungsi" (padahal tetap fungsi); "semua anggota kanan harus kena panah".

### M3 Domain, Kodomain, Range

- **Pengantar:** "**Domain** (daerah asal) = himpunan kiri. **Kodomain** (daerah kawan) = himpunan kanan. **Range** (daerah hasil) = anggota kanan yang **kena panah**."
- **Contoh terbimbing:** A = {1, 2, 3, 4}, B = {1, 2, 3, 4, 5, 6, 7, 8, 9}, f: x → 2x + 1. Anggota kodomain berubah ○ kuning → ◉ hijau saat terkena panah.
- **Latihan:** menentukan ketiganya dari diagram, pasangan berurutan, dan tabel; menemukan anggota kodomain yang bukan range.
- **Miskonsepsi sasaran (utama):** **kodomain dianggap range** (IL01). Setiap latihan wajib memiliki minimal 1 anggota kodomain yang tidak kena panah.
- **Cek kewajaran:** "Apakah semua jawaban range-mu ada di kodomain?"

### M4 Dari Rumus ke Diagram

- **Pengantar:** "Rumus f(x) itu seperti **mesin**: masukkan angka domain, keluarlah pasangannya."
- **Contoh terbimbing 1:** f(x) = 2x + 1, domain {1, 2, 3}: substitusi satu per satu.
- **Contoh terbimbing 2:** f(x) = −2x + 1, domain {−3, 0, 3}: penekanan pada tanda.
- **Latihan (bertingkat):**
  1. a, b positif, domain positif kecil
  2. b negatif (f(x) = 3x − 4)
  3. a negatif (f(x) = −2x + 5)
  4. domain memuat bilangan negatif
  5. domain dalam notasi {x | −2 ≤ x ≤ 2, x ∈ Z}
  6. mencari nilai x jika f(x) diketahui (pengayaan)
- **Miskonsepsi/kesalahan sasaran:** (−)×(−); −a + b; anggota domain terlewat; menulis (f(x), x) terbalik.
- **Aturan tampilan:** satu anggota domain per langkah (F3); tabel dan diagram mini terisi bertahap.

### M5 Membaca Grafik

- **Pengantar:** "Grafik itu pasangan berurutan yang digambar sebagai titik. Domain dibaca di sumbu-X, range dibaca di sumbu-Y."
- **Contoh terbimbing:** titik-titik f(x) = x + 2 untuk domain {0, 1, 2, 3}; proyeksi biru ke sumbu-X dan hijau ke sumbu-Y.
- **Latihan:** membaca domain/range dari grafik titik; mencocokkan grafik dengan tabel; (pengayaan) grafik garis dari x = −2 sampai x = 3 dan batas range-nya.
- **Miskonsepsi sasaran:** membaca range di sumbu-X; menganggap seluruh sumbu sebagai domain.

### M6 Fungsi di Sekitar Kita

- **Pengantar:** "Ongkos kirim paket, harga pulsa, ongkos ojek… semuanya fungsi!"
- **Contoh terbimbing:** soal ongkos kirim paket (Rp8.000 untuk 1 kg pertama + Rp3.000 per kg berikutnya) dibedah: tandai informasi penting → isi slot Domain/Aturan/Ditanya → hitung → tafsirkan.
- **Latihan:** 4 soal cerita, masing-masing mewakili 1 proses literasi (reasoning, formulating, employing, interpreting).
- **Fitur wajib:** mode Ringkas soal cerita (F7).
- **Catatan:** konteks soal **tidak boleh sama** dengan butir pre/post-test di [instrumen/](instrumen/) (rental sepeda, sewa kostum, parkir sekolah, penitipan tas museum, mesin pendingin, freezer, pulpen, buku tulis). **Rumus, notasi domain, dan himpunan range tes juga tidak boleh dipakai** (diperiksa `tools/validate_content.py`).

## 5. Kisi-kisi bank soal (blueprint)

Total **56 butir** latihan + 6 butir diagnostik + 6 butir pemanasan.

| Modul | Latihan (C) | Variasi (E) | Formulate | Employ | Interpret | Reason | Kesulitan 1/2/3 |
|---|---|---|---|---|---|---|---|
| M1 | 6 | 2 | 2 | 3 | 1 | 2 | 3/3/2 |
| M2 | 6 | 2 | 1 | 2 | 1 | 4 | 3/3/2 |
| M3 | 6 | 2 | 1 | 3 | 2 | 2 | 3/3/2 |
| M4 | 6 | 2 | 1 | 6 | 1 | 0 | 2/4/2 |
| M5 | 6 | 2 | 1 | 3 | 3 | 1 | 3/3/2 |
| M6 | 4 | 4 | 2 | 2 | 2 | 2 | 1/4/3 |
| **Jumlah** | **34** | **14** | **8** | **19** | **10** | **11** | **15/20/13** (48)* |

\* Total latihan + variasi = 48. Ditambah 8 soal contoh terbimbing (B), menjadi 56.

**Sebaran konteks** (untuk butir E dan M6): personal ≥ 40%, sosial ≥ 25%, pekerjaan ≥ 15%, ilmiah ≥ 10%.

**Aturan penulisan butir:**
- Kalimat ≤ 20 kata. Soal cerita ≤ 60 kata, disertai versi `promptShort`.
- Bilangan ≤ 3 digit untuk M1–M5. Bilangan ribuan rupiah hanya di M6.
- Setiap butir M3–M6 tentang range wajib memuat minimal 1 anggota kodomain yang bukan range.
- Skema JSON: lihat `Item` di [api.md §4.1](api.md).

## 6. Pola hint (F10)

| Level | Pola kalimat | Contoh (M4, f(x) = −2x + 1, x = −3) |
|---|---|---|
| 1 Pemantik | Pertanyaan yang mengarahkan perhatian | "Tanda apa yang dimiliki −2 dan −3? Negatif × negatif hasilnya…?" |
| 2 Contoh sejenis | Contoh dengan angka berbeda | "Contoh: −2 × (−4) = 8, lalu 8 + 1 = 9." |
| 3 Langkah terbuka | Langkah soal ini tanpa hasil akhir | "−2 × (−3) = 6. Sekarang 6 + 1 = …" |

**Umpan balik berdasarkan jenis kesalahan (M4):**

| `errorType` | Umpan balik |
|---|---|
| `sign` | "Hampir! Cek lagi tandanya: negatif × negatif = positif." |
| `multiply` | "Perkaliannya belum tepat. Coba hitung −3 × 2 dulu, lalu pikirkan tandanya." |
| `add` | "Perkaliannya sudah benar 👍 Sekarang cek penjumlahannya." |
| `skipped` | "Masih ada anggota domain yang belum dimasukkan ke mesin." |
| `swapped_pair` | "Ingat: (x, y) → angka domain di depan, hasilnya di belakang." |
| `codomain_as_range` | "Range hanya angka yang **kena panah**. Coba lihat lagi angka yang masih kuning." |

## 7. Kamus notasi (F4) 🔍 perlu validasi ahli

| Simbol | Istilah formal | Bahasa santai |
|---|---|---|
| { } | himpunan | "kumpulan" |
| x ∈ A | x anggota A | "x termasuk di dalam A" |
| x ∉ A | x bukan anggota A | "x tidak termasuk di dalam A" |
| { x \| … } | himpunan x dengan syarat … | "kumpulan semua x yang memenuhi syarat …" |
| \| | dengan syarat | "dengan syarat" / "yang" |
| < , > | kurang dari, lebih dari | "lebih kecil dari", "lebih besar dari" |
| ≤ , ≥ | kurang dari atau sama dengan, … | "paling besar…", "paling kecil…" |
| N | bilangan asli | "1, 2, 3, … (angka untuk menghitung)" |
| bilangan cacah | — | "0, 1, 2, 3, …" |
| Z | bilangan bulat | "…, −2, −1, 0, 1, 2, … (tanpa koma/pecahan)" |
| R | bilangan real | "semua angka, termasuk pecahan dan desimal" |
| (x, y) | pasangan berurutan | "pasangan: depan dari kiri, belakang dari kanan" |
| f: A → B | fungsi f dari A ke B | "aturan f yang memasangkan setiap anggota A ke B" |
| f(x) | nilai fungsi di x | "hasil mesin f kalau dimasukkan x" |
| f: x → 2x + 1 | rumus/aturan fungsi | "setiap x diubah jadi 2 kali x tambah 1" |
| −2 ≤ x ≤ 3 | x di antara −2 dan 3 (inklusif) | "x dari −2 sampai 3, ujungnya ikut" |

**Contoh terjemahan kalimat utuh:**
`{x | −2 ≤ x ≤ 3, x ∈ Z}` → "Kumpulan semua bilangan bulat x dari −2 sampai 3 (ujungnya ikut), yaitu −2, −1, 0, 1, 2, 3."

## 8. Diagnostik prasyarat (F11)

| No | Butir | Kunci | Keterampilan |
|---|---|---|---|
| D1 | −4 × 3 = … | −12 | `neg_times_pos` |
| D2 | −5 × (−2) = … | 10 | `neg_times_neg` |
| D3 | −7 + 3 = … | −4 | `add_negative` |
| D4 | 2 − 9 = … | −7 | `subtract` |
| D5 | Jika x = −1, nilai 3x + 4 = … | 1 | substitusi |
| D6 | Anggota {x | 1 < x < 5, x ∈ bilangan asli} adalah … |\| 1 < x < 5, x ∈ bilangan asli} adalah … | {2, 3, 4} | notasi himpunan |

**Aturan jalur:** benar D1–D4 < 3 → tampilkan W0 sebelum M4. D6 salah → aktifkan sorotan Kamus Notasi di M1.

## 9. Skala beban kognitif di aplikasi (D12)

Usulan default: **skala Paas (1 butir, 9 poin)** di akhir tiap modul. 🔍 Peneliti dapat menggantinya.

> **"Seberapa besar usaha pikiranmu untuk memahami modul tadi?"**
> 1 Sangat-sangat ringan · 2 · 3 · 4 · 5 Sedang · 6 · 7 · 8 · 9 Sangat-sangat berat

Tampil sebagai 9 tombol berlabel angka. Hanya label ujung dan tengah yang bertulisan. Tidak ada jawaban benar/salah. Disimpan sebagai event `load_rating`.

## 10. Prompt "Jelaskan ke Teman" (F9)

| Modul | Prompt (pilihan kalimat atau isian singkat) |
|---|---|
| M1 | "Temanmu menulis (5, 2) untuk panah dari 2 ke 5. Apa yang salah?" |
| M2 | "Kenapa relasi ini **bukan** fungsi? Karena anggota ___ punya ___ panah." |
| M3 | "Angka 9 ada di kodomain tapi bukan range, karena ___." |
| M4 | "Langkah mana yang paling sering bikin salah? Kasih tips ke temanmu." |
| M5 | "Domain dibaca di sumbu ___, range dibaca di sumbu ___." |
| M6 | "Apa persamaan soal ongkos kirim dengan soal harga pulsa?" (transfer, GL05) |

## 11. Status validasi

| Bagian | Validator | Status |
|---|---|---|
| TP & peta modul | Ahli materi 1–2 | ⬜ belum |
| Kamus notasi | Ahli materi | ⬜ belum |
| Bank soal | Ahli materi + uji keterbacaan 2 siswa | ⬜ belum |
| Bahasa santai | Uji keterbacaan siswa kelas VIII | ⬜ belum |
