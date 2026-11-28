# PRD — Aplikasi "Jembatan Fungsi"

> Product Requirements Document · Versi 0.1 (draf) · 13 November 2026
> Tahap ADDIE: keluaran **Analysis → masukan Design**
> Status: beberapa keputusan teknis menunggu sesi interview (lihat §12)

---

## 1. Ringkasan

Jembatan Fungsi adalah aplikasi Android untuk siswa SMP kelas VIII (Kurikulum Merdeka, Fase D) yang mempelajari **Relasi dan Fungsi**, khususnya **domain, kodomain, dan range**. Aplikasi dirancang dengan prinsip **Cognitive Load Theory (CLT)**:

- menekan **extraneous load** (beban dari cara penyajian),
- mengelola **intrinsic load** (kerumitan materi) secara bertahap,
- mendorong **germane load** (pembentukan skema pemahaman).

Kemampuan yang ditargetkan meningkat adalah **Literasi Matematika** (*Mathematical Literacy*): kemampuan merumuskan, menerapkan, dan menafsirkan matematika dalam berbagai konteks.

Ilustrasi 3D memakai **three.js** sebagai pelengkap. Ilustrasi ini tidak boleh menjadi sumber distraksi.

## 2. Latar belakang & bukti lapangan

Sumber: Laporan Hasil Wawancara (tahap Analysis ADDIE), 07 November 2026. Ada 1 informan wawancara mendalam (**S01**) dan observasi tugas pemicu oleh **S01 & S02** (didampingi S03) di Zoom.

> Kebijakan privasi repositori: dokumen dan kode **hanya memakai kode informan** (S01, S02, S03), tidak memakai nama.

**Temuan inti (Kesimpulan §J laporan):** Hambatan utama S01 bukan pada menghafal definisi. Hambatannya adalah **lonjakan beban kognitif saat representasi berpindah dari diagram panah (visual) ke bentuk simbolik**, yaitu rumus f(x), notasi kurung kurawal, dan grafik Kartesius.

| Kode | Bukti (ringkasan kutipan S01) | Jenis beban | Implikasi |
|---|---|---|---|
| K03 | Langsung paham kalau ada diagram panah, tapi pusing kalau hanya pasangan berurutan atau rumus f(x) | IL (transisi representasi) | Jembatan antar-representasi |
| IL01 | Range tertukar dengan kodomain. "Semua angka di kanan dikira range" | IL1 (miskonsepsi) | Pembeda visual kodomain vs range |
| IL02 | Substitusi satu per satu sering terlewat atau salah hitung, lalu salahnya merambat | IL2 (interaktivitas unsur) | Substitusi bertahap per anggota |
| IL03 / IL05 | Bilangan negatif dan aljabar membuat "pusing dan males duluan" | IL3 (prasyarat) | Diagnostik & dukungan prasyarat |
| IL04 | Grafik Kartesius garis miring: bingung batas domain/range | IL1, IL3 | Highlighter grafik |
| EL01 | Simbol kurung kurawal membuat pusing, padahal maksudnya sederhana | EL1 | Penerjemah notasi ke bahasa sehari-hari |
| EL02 | Tabel di bawah, keterangan di atas, jadi bolak-balik (*split attention*); bahasa buku terlalu baku | EL2 | Integrasi teks–visual; bahasa ringkas |
| EL03 / DS03 | Tolak warna ngejreng dan animasi kelap-kelip. Minta warna fungsional: domain biru, kodomain kuning, range hijau | EL2 | Sistem warna fungsional; animasi minimal |
| EL04 | Guru terlalu cepat saat substitusi ke pasangan berurutan | EL3 (pacing) | Tempo dikendalikan siswa |
| EL05 | Soal cerita berbelit, angka penting "ketutupan" | EL1 | Penanda informasi penting di soal cerita |
| GL01 | Paham saat menggambar panah sendiri | GL1 | Kanvas drag-and-drop |
| GL02 | Memeriksa: range harus ada di kodomain | GL2 | Pemeriksaan kewajaran (range ⊆ kodomain) |
| GL03 / DS02 | Ingin dituntun step-by-step, tidak langsung diberi jawaban; bantuan muncul saat salah terus atau lewat tombol hint | GL3 | Hint bertingkat yang memudar (*fading*) |
| GL04 | Menjelaskan ke teman membuat makin paham | GL2 | Prompt penjelasan diri (*self-explanation*) |
| GL05 | Transfer dengan mencari pola: domain, lalu rumus, lalu range | GL3 | Variasi konteks dengan struktur sama |

**Keterbatasan bukti:** Data berasal dari satu informan mendalam dan dua lembar observasi. Pedoman wawancara belum tervalidasi empiris (laporan §A, §I). Semua fitur di bawah adalah **hipotesis desain** yang harus diuji pada tahap Implement/Evaluate.

## 3. Tujuan

| # | Tujuan | Ukuran |
|---|---|---|
| G1 | Siswa dapat menentukan domain, kodomain, dan range dari **5 representasi**: diagram panah, himpunan pasangan berurutan, tabel, rumus f(x), grafik | Skor post-test per representasi |
| G2 | Miskonsepsi "kodomain = range" berkurang | % jawaban yang memasukkan anggota kodomain tanpa pasangan ke range |
| G3 | Kesalahan hitung substitusi (terutama bilangan negatif) berkurang | Jumlah salah hitung per soal (log aplikasi) |
| G4 | Literasi matematika meningkat (lihat §5) | Tes literasi pre–post (*n-gain*) |
| G5 | Beban kognitif yang dirasakan tetap rendah–sedang | Skala beban kognitif singkat setelah tiap modul (instrumen ditentukan peneliti) |

## 4. Pengguna

| Persona | Deskripsi | Kebutuhan utama |
|---|---|---|
| **Siswa kelas VIII** (pengguna utama) | Baru mempelajari fungsi, kemampuan aljabar dan bilangan negatif beragam, terbiasa belajar dari ceramah dan buku paket | Visual jelas, bahasa santai, langkah pelan, bantuan saat macet |
| **Guru matematika** (sekunder) | Memakai aplikasi di kelas atau sebagai tugas | Melihat progres dan miskonsepsi umum *(cakupan menunggu interview)* |
| **Peneliti / pengembang** (Anda) | Mahasiswa Pendidikan Matematika, mengembangkan dengan *vibe coding* | Log data untuk tahap Evaluate, mudah dimodifikasi |

## 5. Kerangka Literasi Matematika

Mengacu pada kerangka PISA 2022 (proses: **Merumuskan, Menerapkan, Menafsirkan & Mengevaluasi**, ditambah **Penalaran Matematis**) dan konteks: personal, pekerjaan, sosial, ilmiah.

| Proses literasi | Wujud pada materi fungsi | Fitur pendukung |
|---|---|---|
| **Merumuskan** (*formulate*) | Mengubah soal cerita menjadi himpunan domain dan aturan f(x) | F7 Penanda Soal Cerita, F4 Penerjemah Notasi |
| **Menerapkan** (*employ*) | Substitusi domain ke f(x), menyusun pasangan berurutan, menentukan range | F3 Substitusi Bertahap, F2 Generator Diagram |
| **Menafsirkan & Mengevaluasi** (*interpret*) | Memaknai range dalam konteks ("tarif parkir yang mungkin"), memeriksa kewajaran | F8 Cek Kewajaran, F5 Highlighter Grafik |
| **Penalaran** (*reason*) | Menjelaskan mengapa suatu relasi fungsi atau bukan, dan mengapa angka tertentu bukan range | F9 Jelaskan ke Teman, F1 Kanvas Panah |

Setiap soal di bank soal **wajib** diberi label proses literasi dan konteks (lihat [api.md](api.md) skema `Item`).

## 6. Cakupan materi

**Masuk cakupan (MVP):**
1. Relasi dan penyajiannya (diagram panah, pasangan berurutan, diagram Kartesius)
2. Fungsi: syarat fungsi (setiap anggota domain tepat satu pasangan)
3. Domain, kodomain, range dan perbedaannya
4. Rumus fungsi linear f(x) = ax + b (termasuk a atau b negatif), dengan domain himpunan diskrit
5. Tabel fungsi dan grafik titik diskrit
6. Soal cerita kontekstual (literasi)

**Perluasan (pasca-MVP):**
- Grafik garis kontinu dengan domain interval ({x | −2 ≤ x ≤ 3, x ∈ R})
- Fungsi kuadrat sederhana
- Korespondensi satu-satu

**Di luar cakupan:** fungsi komposisi/invers (materi SMA), kalkulus.

## 7. Fitur

Prioritas: **P0** = MVP wajib, **P1** = sebaiknya ada, **P2** = nanti.

| ID | Fitur | Prioritas | Bukti | Beban yang dikelola | Kriteria penerimaan (ringkas) |
|---|---|---|---|---|---|
| **F1** | **Kanvas Diagram Panah (drag & drop)**: siswa menarik panah dengan jari dari anggota domain ke kodomain. Daftar domain/kodomain/range di bawahnya ikut diperbarui langsung | P0 | GL01, DS01 | GL ↑ | Panah bisa dibuat/dihapus dengan sentuhan; daftar range diperbarui < 100 ms; status "fungsi / bukan fungsi" beserta alasannya |
| **F2** | **Generator Diagram Panah dari f(x)**: input rumus dan domain, lalu diagram panah, tabel, dan pasangan berurutan tampil **berdampingan dan tertaut** | P0 | IL01, K03, matriks H | IL ↓ (jembatan representasi) | Menyentuh satu anggota menyorot elemen yang sama di semua representasi |
| **F3** | **Substitusi Bertahap**: "Masukkan x = 1 ke f(x) = −3x + 2" → siswa mengisi tiap langkah (kalikan tanda, lalu tambah/kurang) → baru lanjut ke anggota berikutnya | P0 | IL02, IL03, EL04, GL03 | IL ↓, EL ↓ | Satu anggota per layar; langkah yang salah diberi umpan balik spesifik (mis. "cek tanda: (−3)×(−2) = ?"); tempo dikendalikan siswa |
| **F4** | **Penerjemah Notasi ("Bahasa Santai")**: ketuk simbol {x \| x < 5, x ∈ R} lalu muncul terjemahan kalimat sehari-hari | P0 | EL01, DS01, matriks H | EL ↓ | Mencakup minimal: { }, \|, ∈, <, ≤, >, ≥, R, Z, N, (x, y), f: A → B, f(x) |
| **F5** | **Highlighter Grafik**: di grafik Kartesius, proyeksi domain menyala biru di sumbu-X dan range hijau di sumbu-Y; siswa menggeser titik/ujung garis | P1 (diskrit P0) | IL04, DS02 | IL ↓ | Batas domain/range ditampilkan sebagai pita berwarna dan teks interval |
| **F6** | **Warna Fungsional**: domain = biru, kodomain = kuning, range = hijau, konsisten di **semua** layar. Tanpa warna dekoratif lain | P0 | EL03 | EL ↓ | Lolos uji kontras WCAG AA; warna tidak menjadi satu-satunya penanda (ada label/ikon) |
| **F7** | **Penanda Soal Cerita**: soal panjang bisa dilipat ke "inti soal"; siswa menandai angka/kata penting lalu menyeretnya ke slot domain/aturan | P1 | EL05, IL05 | EL ↓, GL ↑ | Mode "ringkas" tersedia; penandaan tersimpan |
| **F8** | **Cek Kewajaran**: setelah menjawab range, aplikasi meminta siswa memeriksa "apakah semua angka range ada di kodomain?" | P0 | GL02 | GL ↑ | Muncul sebagai satu langkah refleksi, bukan pop-up mengganggu |
| **F9** | **Jelaskan ke Teman**: prompt penjelasan diri berbentuk pilihan kalimat/isian singkat ("Angka 7 bukan range karena …") | P1 | GL04 | GL ↑ | Maks. 1 prompt per sub-bab |
| **F10** | **Hint Bertingkat & Fading**: 3 level (pertanyaan pemantik → contoh sejenis → langkah terbuka). Hint otomatis ditawarkan setelah 2 kali salah; dukungan berkurang seiring progres | P0 | GL03, DS02 | EL ↓ di awal, GL ↑ di akhir | Jawaban akhir tidak pernah ditampilkan sebelum level 3 |
| **F11** | **Diagnostik Prasyarat**: 5–8 butir singkat (operasi bilangan negatif, substitusi, himpunan) → jalur belajar menyesuaikan | P1 | IL03 | IL ↓ | Hasil menentukan apakah modul "Pemanasan Bilangan Negatif" ditampilkan |
| **F12** | **Variasi Konteks / Transfer**: soal dengan struktur sama dan cerita berbeda; setelah selesai, siswa diminta menemukan "pola yang sama" | P1 | GL05 | GL ↑ | Tiap konsep punya ≥ 3 konteks (personal, sosial, ilmiah) |
| **F13** | **Ilustrasi 3D (three.js)**: "Mesin Fungsi" 3D (input masuk, diproses, output keluar) dan adegan konteks soal cerita. **Dikendalikan siswa** (tombol putar/langkah), statis secara default | P1 | Permintaan peneliti; dibatasi EL03/DS03 | GL ↑ (bila terkendali) | Tidak ada animasi otomatis berulang; ada fallback 2D; ≥ 30 fps di perangkat target |
| **F14** | **Log Pembelajaran & Ekspor**: catat percobaan, kesalahan, penggunaan hint, waktu; ekspor CSV untuk peneliti | P0 | Kebutuhan Evaluate ADDIE | — | Hanya kode siswa, tanpa nama; ekspor CSV berfungsi offline |
| **F15** | **Dasbor Guru (online)** | — | D3 | — | Di luar cakupan (offline-only) |
| **F16** | **Mode Kelas**: guru memasukkan PIN untuk membuka modul sesuai pertemuan; siswa tidak bisa melompat ke modul yang belum dibuka | P0 | D4, D5 | EL3 ↓ (pacing seragam) | PIN guru di Pengaturan; status modul terkunci/terbuka tersimpan lokal |

## 8. Alur belajar (per modul)

```
Diagnostik (sekali)
   ↓
[Modul] Pengantar singkat (≤ 3 layar, bahasa santai)
   ↓
Contoh terbimbing (worked example) ── dengan F2/F3 ──
   ↓
Coba sendiri dengan hint (F1/F3 + F10)
   ↓
Cek kewajaran (F8) → Jelaskan ke Teman (F9)
   ↓
Variasi konteks / soal literasi (F12, F7)
   ↓
Ringkasan + skala beban kognitif singkat
```

Urutan representasi mengikuti temuan K03: **diagram panah → pasangan berurutan → tabel → rumus f(x) → grafik diskrit → grafik kontinu**. Setiap langkah ke representasi baru **tetap menampilkan diagram panah sebagai jangkar** sampai siswa menyembunyikannya sendiri.

## 9. Kebutuhan non-fungsional

| Area | Kebutuhan |
|---|---|
| Platform | Android (spesifikasi minimum menunggu interview, sementara Android 8.0 / API 26+) |
| Offline | Semua fitur belajar berjalan **tanpa internet** |
| Performa | Buka aplikasi < 3 detik; interaksi kanvas < 100 ms; scene 3D lazy-load |
| Ukuran | APK < 30 MB (sementara) |
| Aksesibilitas | Target sentuh ≥ 48 dp; kontras WCAG AA; mendukung `prefers-reduced-motion`; ukuran huruf dapat diperbesar |
| Bahasa | Bahasa Indonesia ragam santai-sopan untuk instruksi; istilah formal tetap diperkenalkan berdampingan |
| Privasi | Tanpa nama, tanpa lokasi, tanpa iklan; persetujuan orang tua untuk pengumpulan data riset |

## 10. Metrik keberhasilan (tahap Evaluate)

- **Efektivitas:** n-gain tes literasi matematika (pre–post), skor per representasi
- **Miskonsepsi:** frekuensi kesalahan "kodomain sebagai range" turun dari sesi 1 ke sesi akhir
- **Beban kognitif:** rata-rata skala beban yang dirasakan per modul (instrumen dipilih peneliti)
- **Kemandirian:** proporsi soal diselesaikan tanpa hint level 3 meningkat (indikator *fading*)
- **Kepraktisan:** angket respons siswa dan guru (skala kepraktisan media)
- **Kevalidan:** validasi ahli materi dan ahli media (mis. Aiken's V) sebelum uji coba

## 11. Bukan tujuan (non-goals)

- Gamifikasi ramai (lencana berkedip, konfeti, leaderboard). Bertentangan dengan EL03/DS03.
- Kalkulator yang langsung memberi jawaban akhir.
- Chat AI generatif untuk siswa (risiko jawaban salah dan privasi). Bisa ditinjau ulang nanti.
- iOS (bisa nanti bila memakai stack lintas platform).

## 12. Pertanyaan terbuka (dijawab lewat interview)

1. Pendekatan teknis: aplikasi hibrida web (Capacitor + three.js) atau native Kotlin + WebView untuk three.js?
2. Spesifikasi HP siswa target (RAM, versi Android, ukuran layar)?
3. Apakah perlu akun, sinkronisasi online, dan dasbor guru, atau cukup offline + ekspor CSV?
4. Pemakaian: di kelas (dipandu guru), tugas rumah, atau keduanya? Berapa lama per sesi?
5. Instrumen literasi matematika dan beban kognitif yang akan dipakai pada tahap Evaluate?
6. Nama aplikasi final dan identitas visual?
7. Cara distribusi: APK langsung, Google Play, atau keduanya?

### 12.1 Log keputusan interview

| # | Tanggal | Pertanyaan | Keputusan | Dampak |
|---|---|---|---|---|
| D1 | 2026-11-13 | Pendekatan teknis | **Hibrida web**: React + TS + Capacitor → APK | architecture.md §1 final |
| D2 | 2026-11-13 | Perangkat siswa | **Campuran / belum diketahui** | Tier perangkat otomatis (high/mid/low) wajib; fallback 2D wajib; uji di HP 2 GB |
| D3 | 2026-11-13 | Konektivitas | **Offline + ekspor CSV**, tanpa akun/server | F15 Dasbor Guru dan api.md §5 dibekukan (di luar cakupan) |
| D4 | 2026-11-13 | Konteks pemakaian | **Di kelas, dipandu guru** | Perlu "Mode Kelas": guru mengunci/membuka modul sesuai pertemuan; sesi dirancang ±2×40 menit; panduan guru jadi prioritas |
| D5 | 2026-11-13 | Pengaturan alur kelas | **PIN guru membuka modul** | F16 naik ke P0 |
| D6 | 2026-11-13 | Scene 3D | **Keempatnya**: Mesin Fungsi, Dua Pulau, Adegan Konteks, Grafik Kartesius berlapis | design.md §7 diperluas. Grafik 3D hanya di Lab/opsional, default 2D, karena paling berisiko menambah EL |
| D7 | 2026-11-13 | Orientasi | **Potret**, lanskap hanya di Lab & grafik | — |
| D8 | 2026-11-13 | Distribusi | **APK langsung** (WhatsApp/Drive) | Perlu panduan instalasi bergambar; APK bertanda tangan dengan keystore yang dicadangkan; nomor versi tampil di Pengaturan |
| D9 | 2026-11-13 | Nama aplikasi | **Jembatan Fungsi** | Metafora jembatan dipakai konsisten: panah = jembatan, scene Dua Pulau sebagai ikon/identitas |
| D10 | 2026-11-13 | Jumlah pertemuan | **3 pertemuan** (±2×40 menit) | P1: M1–M2 · P2: M3–M4 · P3: M5–M6. Pre-test & post-test di luar 3 pertemuan ini (waktu ⏳) |
| D11 | 2026-11-13 | Instrumen Evaluate | Tes literasi (pre/post, n-gain), skala beban kognitif, angket kepraktisan siswa & guru, validasi ahli (Aiken's V) | §10 dikonfirmasi |
| D12 | 2026-11-13 | Skala beban di aplikasi | **Ya, di akhir tiap modul** | Layar `LoadRating` (event `load_rating`). Usulan default: skala Paas 9 poin (1 butir) agar singkat; jenis skala final ⏳ |
| D13 | 2026-11-13 | Bahasa pemrograman (syarat mata kuliah) | **JavaScript** (React + Vite + Capacitor + three.js) untuk aplikasi; **Python** (Pydantic, Streamlit, pandas, SciPy) untuk validator konten & dasbor analisis peneliti | TypeScript diganti JavaScript + JSDoc; aplikasi tetap offline karena Python berjalan di laptop peneliti |
| D15 | 2026-11-27 (diperbarui 2026-11-28) | Tutor AI (chatbot) | **Ya**: chatbot interaktif "Kak Jembatan": (1) **Tanya Kak Jembatan**, tanya-jawab bebas saat siswa tidak mengerti, termasuk tombol "🤖 Tanya" di setiap soal; (2) bimbingan soal Mathematical Literacy. Mengikuti **RMT** (3 fase, fungsi kognitif, alat psikologis, mediasi MLE) dan **beban kognitif** (IL/EL/GL); **hanya materi Relasi & Fungsi aplikasi** (topik lain ditolak); tidak memberi jawaban akhir soal | AI gratis lewat fungsi Netlify: Gemini → Groq → Pollinations.ai (tanpa kunci); kunci di server; jawaban dasar/mode terpandu tanpa internet; privacy.md §9 |
| D14 | 2026-11-14 | Warna logo & tema | Logo dan tema aplikasi **soft pink + soft green** (bukan biru). Warna himpunan domain biru / kodomain kuning / range hijau **tetap**, karena permintaan siswa (EL03) | design.md §2.2 diperbarui; kontras WCAG AA diverifikasi |

## 13. Risiko

| Risiko | Mitigasi |
|---|---|
| Bukti dari 1–2 siswa tidak mewakili populasi | Uji coba kelompok kecil sebelum lapangan; dokumentasikan variasi |
| 3D menambah extraneous load | 3D opsional, statis secara default, dikendalikan siswa, diuji A/B dengan versi 2D |
| HP siswa kelas bawah lambat | Lazy-load three.js, fallback 2D, uji di perangkat RAM 2–3 GB |
| Kode hasil vibe coding sulit dirawat | Ikuti [AGENTS.md](AGENTS.md); tes unit pada mesin matematika |
| Penerjemah notasi menyederhanakan secara keliru | Setiap terjemahan divalidasi ahli materi |

---
Dokumen terkait: [README.md](README.md) · [architecture.md](architecture.md) · [design.md](design.md) · [api.md](api.md) · [task.md](task.md) · [AGENTS.md](AGENTS.md)
