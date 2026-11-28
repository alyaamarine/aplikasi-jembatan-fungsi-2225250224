# Task — Jembatan Fungsi

> Daftar pekerjaan mengikuti ADDIE. Centang `[x]` saat selesai.
> ⏳ = bergantung pada hasil interview.

## A. Analysis ✅ (selesai — laporan wawancara 07 Nov 2026)

- [x] Wawancara mendalam S01 + observasi tugas pemicu S01 & S02
- [x] Peta sumber beban kognitif (IL/EL/GL)
- [x] Matriks temuan → fitur
- [x] Pastikan tidak ada nama informan di repositori (dicek sebelum commit pertama)
- [ ] (Disarankan) Wawancara tambahan S02/S03 untuk melihat variasi temuan

## B. Design

- [x] Draf PRD, arsitektur, design system, API, AGENTS (dokumen ini)
- [x] Interview spesifikasi Android & keputusan teknis (D1–D13 di [prd.md §12.1](prd.md))
- [ ] Finalkan identitas visual (nama sudah final: Jembatan Fungsi, D9)
- [x] Susun peta modul M1–M6 beserta tujuan pembelajaran per modul (draf di content.md)
- [x] Kisi-kisi tes literasi matematika pre & post (instrumen/)
- [x] Rencana evaluasi, kebijakan privasi, panduan guru (draf)
- [x] Lembar validasi ahli materi & media, angket kepraktisan siswa & guru (instrumen/)
- [x] Tulis bank soal awal: 8 butir per modul M1–M6 (48) + D0 & W0 (12) — menunggu validasi ahli
- [ ] Glosarium notasi 16 simbol sudah ditulis → tinggal validasi ahli materi
- [ ] Wireframe low-fi semua layar (bisa di Figma atau kertas)
- [ ] Rancang storyboard 3D: Mesin Fungsi, Dua Pulau, 1 adegan konteks
- [x] Pilih instrumen: tes literasi (pre/post, instrumen/), skala Paas, angket kepraktisan (D11)
- [ ] Validasi desain oleh ahli materi & ahli media (lembar validasi + Aiken's V)

## C. Develop

### Sprint 0 — Fondasi
- [x] Inisialisasi Vite + React (JavaScript), Vitest
- [x] Tambah Capacitor + platform Android; build APK debug (uji di HP nyata: belum)
- [x] `theme/tokens.css` dari [design.md §2](design.md) (light/dark)
- [x] Navigasi bawah 5 tab (Belajar, Tutor, Lab, Kamus, Saya)
- [x] Dexie: skema tabel [api.md §4.2](api.md)

### Sprint 1 — Mesin inti (tanpa UI)
- [x] `core/math`: parse, asLinear, evaluateSteps + tes unit (termasuk bilangan negatif & pecahan)
- [x] `core/relation`: analyze, checkRangeSubset, diagnoseRangeAnswer + tes
- [x] `core/notation`: tokenize, toCasual + tes untuk 10 contoh notasi buku paket

### Sprint 2 — Fitur P0
- [x] F1 ArrowDiagram (drag & drop + mode ketuk-ketuk) dengan ringkasan langsung
- [x] F2 Generator: rumus → diagram + tabel + pasangan berurutan tertaut
- [x] F3 SubstitutionStepper dengan umpan balik jenis kesalahan
- [x] F4 NotationChip + layar Kamus Notasi
- [ ] F6 Warna fungsional di semua komponen; uji simulasi buta warna
- [x] F8 Cek Kewajaran (di akhir Substitusi Bertahap)
- [x] F10 HintPanel 3 level + tawaran otomatis setelah 2x salah
- [x] F14 Telemetri + ekspor CSV

### Sprint 3 — Konten & alur
- [x] Pemutar modul (pengantar → contoh → coba → refleksi → variasi)
- [x] Muat bank soal dari `content/` dengan validasi skema (Python)
- [x] F5 CartesianPlot titik diskrit + highlighter
- [x] F11 Diagnostik prasyarat + modul pemanasan bilangan negatif

### Sprint 4 — Fitur P1 & 3D
- [x] Scene3D wrapper: lazy-load, render-on-demand, dispose, fallback 2D, deteksi tier
- [x] Scene Mesin Fungsi
- [x] Scene Dua Pulau
- [x] Scene Adegan Konteks (loket ekspedisi/ongkos kirim)
- [x] Scene Grafik Kartesius berlapis (Lab saja)
- [x] F16 Mode Kelas (PIN guru)
- [x] F7 StoryProblem — mode ringkas + penandaan angka (seret ke slot belum)
- [x] F9 Jelaskan ke Teman
- [x] F12 Variasi konteks (2–4 soal variasi per modul)
- [x] F5 garis kontinu + interval

### Sprint 5 — Pemolesan
- [ ] Audit aksesibilitas (TalkBack, huruf 200%, kontras)
- [ ] Uji performa di HP kelas bawah ⏳ (target fps & waktu buka)
- [x] Ikon, splash screen, nama final (soft pink + soft green, D14)
- [x] Build rilis bertanda tangan (APK v0.4.0; keystore di ~/JembatanFungsi-Keystore — WAJIB dicadangkan)

### Sprint 6 — Tutor AI (D15)
- [x] Chatbot "Kak Jembatan": 4 soal literasi (satu per indikator) + soal sendiri, rencana bimbingan RMT 5 langkah/3 fase
- [x] Pengelolaan beban kognitif (satu langkah per pesan, sinyal Paham/Bingung/Terlalu banyak, bantuan 3 tingkat, penjaga jawaban akhir)
- [x] Proksi Gemini di Netlify Function; mode terpandu tanpa internet; tes unit & e2e
- [x] Tanya-jawab bebas "Tanya Kak Jembatan" + tombol "🤖 Tanya" di soal; batas materi; penjaga jawaban 6 bentuk soal
- [x] AI gratis tanpa kunci (Pollinations) sebagai cadangan; diuji nyata di server Netlify
- [x] Kunci Gemini gratis yang valid di Netlify; diuji nyata 2026-11-28: dijawab Gemini (flash-lite) dalam ±2 detik
- [x] Revisi surat persetujuan, surat izin, panduan, angket, dan lembar validasi untuk fitur Tutor

## D. Implement

- [ ] Uji coba perorangan (one-to-one) 2–3 siswa: catat kebingungan → perbaikan
- [ ] Uji coba kelompok kecil (6–9 siswa)
- [ ] Uji lapangan di kelas VIII: 3 pertemuan ±2×40 menit (D10)
  - Pertemuan 1: M1 Apa itu Relasi? · M2 Fungsi atau Bukan?
  - Pertemuan 2: M3 Domain, Kodomain, Range · M4 Dari Rumus ke Diagram
  - Pertemuan 3: M5 Membaca Grafik · M6 Fungsi di Sekitar Kita
  - Pre-test sebelum P1, post-test setelah P3 (jadwal ⏳)
- [x] Layar skala beban kognitif di akhir tiap modul (D12)
- [x] Panduan guru bergambar (dokumen/, 4 halaman), termasuk PIN Mode Kelas
- [x] Panduan instalasi APK untuk siswa/orang tua (dokumen/, 2 halaman)
- [x] Lembar penjelasan & surat persetujuan orang tua; draf surat izin penelitian (dokumen/)

## E. Evaluate

- [ ] Pre-test & post-test literasi matematika → n-gain
- [ ] Analisis log: miskonsepsi "kodomain sebagai range", salah hitung tanda, pemakaian hint per level
- [ ] Skala beban kognitif per modul
- [ ] Angket kepraktisan siswa & guru
- [ ] Bandingkan versi 3D vs 2D (bila sampel memadai)
- [ ] Revisi akhir & laporan pengembangan
