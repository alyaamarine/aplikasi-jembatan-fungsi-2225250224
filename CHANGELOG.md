# Changelog

Semua perubahan penting dicatat di sini. Format mengikuti [Keep a Changelog](https://keepachangelog.com/id/1.1.0/), dengan penomoran versi `MAJOR.MINOR.PATCH`.

Setiap APK yang dibagikan ke siswa **wajib** punya entri di sini. Tulis tanggal dan kelompok uji (one-to-one / kelompok kecil / lapangan), agar data penelitian dapat dicocokkan dengan versi aplikasi.

Aturan Android: naikkan `versionCode` (bilangan bulat) setiap rilis, dan samakan `versionName` dengan nomor versi di bawah.

## [Belum dirilis]

### Ditambahkan
- Dokumen perencanaan: prd, design, architecture, api, task, AGENTS, README, CLAUDE
- Spesifikasi materi (content.md), rencana evaluasi (evaluation.md), kebijakan data (privacy.md), panduan guru
- Instrumen tes literasi matematika pre-test & post-test paralel (`instrumen/`)

## [0.5.1] - 2026-12-01 — Soal tes tidak bocor ke aplikasi (untuk uji coba 2 siswa)

### Diperbaiki
- M4 Contoh 2 dan pertanyaan refleksi: rumus −3x + 2 (sama dengan pre-test no. 3) diganti −2x + 1
- M6-STORY-006: tiket bus Rp4.000 (rumus sama dengan post-test no. 4) diganti Rp3.500
- Kamus: contoh {x | 0 ≤ x ≤ 5, x ∈ bilangan cacah} (sama dengan soal tes no. 3) diganti 0 ≤ x ≤ 3
- Lab Rumus → Diagram: contoh isian −3x + 2 diganti −2x + 1
- Tutor T3: museum Rp4.000 diganti kebun binatang Rp6.000 (post-test memakai museum dan 4.000x)
- Panduan guru: langkah Mode Guru, ekspor data, ukuran APK, dan kebutuhan internet disesuaikan dengan aplikasi

### Ditambahkan
- Validator menolak rumus, notasi domain, dan himpunan range soal tes di modul, soal, Lab, Kamus, dan Tutor; tes regresi di `analisis/test_konten.py`

## [0.5.0] - 2026-11-28 — Tanya Kak Jembatan (chatbot tanya-jawab)

### Ditambahkan
- **Tanya Kak Jembatan**: chatbot tanya-jawab bebas di tab Tutor. Siswa bertanya saat tidak mengerti; tutor menjelaskan singkat dengan contoh kecil, lalu mengajukan pertanyaan cek pemahaman (RMT + beban kognitif). Ada contoh pertanyaan dan tombol "Masih bingung / Terlalu panjang / Paham"
- Tombol **🤖 Tanya** di setiap soal modul: tutor membantu soal yang sedang dikerjakan tanpa memberi jawaban akhir (penjaga untuk 6 bentuk jawaban)
- **Batas materi**: tutor hanya membantu materi Relasi & Fungsi aplikasi; pertanyaan di luar itu ditolak dengan sopan
- **AI gratis tanpa kunci**: server mencoba Gemini → Groq → Pollinations.ai, sehingga chatbot tetap jalan walau belum ada kunci (tanpa kunci dibatasi ±1 jawaban/45 detik)
- Jawaban dasar tanpa internet untuk konsep utama (kodomain–range, syarat fungsi, grafik, bilangan negatif, notasi)

### Diperbaiki (server, tanpa perlu APK baru)
- Gemini sempat melewati batas waktu karena mode "berpikir"; kini model lite dicoba dulu dan model yang lambat dilewati (jawaban ±2 detik)

### Diubah
- Dokumen & instrumen menyebut penyedia AI gratis dan fitur tanya-jawab; angket siswa 19 butir, validasi materi 28 butir

## [0.4.0] - 2026-11-27 — Tutor AI berbasis RMT

### Ditambahkan
- Tab **Tutor**: chatbot "Kak Jembatan" yang membimbing soal Mathematical Literacy (4 soal, satu per indikator, ditambah soal buatan siswa) mengikuti tahapan Rigorous Mathematical Thinking: Fase I pengembangan kognitif, Fase II konten sebagai proses (alat psikologis: tabel, diagram panah, garis bilangan, persamaan), Fase III konstruksi konsep (bukti logis, kewajaran, refleksi)
- Pengelolaan beban kognitif: satu langkah per pesan, pesan singkat, tombol "Paham / Bingung / Terlalu banyak", bantuan 3 tingkat, penjaga agar jawaban akhir tidak dibocorkan
- Fungsi server Netlify `/api/tutor` (Google Gemini, kunci API di server) dan mode terpandu tanpa internet
- APK di halaman Releases juga tersedia dengan nama tetap `JembatanFungsi.apk` (tautan unduh tidak berubah antar versi)

### Diubah
- Privasi: izin internet kini dipakai khusus untuk Tutor AI (privacy.md §9, D15)
- Dokumen & instrumen direvisi untuk Tutor AI: surat persetujuan orang tua (penjelasan pengiriman data + pilihan izin Tutor AI), draf surat izin, panduan guru (bagian Tutor), panduan instalasi, angket kepraktisan siswa (18 butir) & guru (15 butir), lembar validasi ahli materi (27 butir, aspek Tutor AI berbasis RMT) & media (24 butir)

## [0.3.3] - 2026-11-14 — APK RILIS pertama (bertanda tangan)

### Ditambahkan
- APK rilis bertanda tangan (`npm run apk:release`); keystore disimpan di luar proyek (`~/JembatanFungsi-Keystore`)
- Repositori git; tes penjaga encoding (mojibake & BOM) di semua file sumber
- Dokumen pendukung: angket kepraktisan guru, lembar penjelasan & persetujuan orang tua, draf surat izin penelitian, panduan guru, panduan instalasi (folder `dokumen/`)

### Diperbaiki
- Teks rusak di layar Saya sejak 0.3.0 ("P1 Â· M1", "4â€“6 angka") akibat file tersimpan dengan encoding salah
- Kotak centang & penggeser memakai warna tema (sebelumnya biru bawaan, mirip warna domain)

### Catatan pemasangan
- APK rilis ditandatangani dengan kunci berbeda dari APK debug. HP yang pernah memasang versi debug harus **meng-uninstall** versi debug dulu.

## [0.3.2] - 2026-11-14 — build pengembangan

### Diubah
- Tema aplikasi soft pink + soft green (D14): latar & kartu soft pink, kepala & bilah tab soft green, tombol dan pilihan aktif soft pink. Mode gelap ikut disesuaikan. Semua pasangan warna lolos kontras WCAG AA.
- Warna himpunan (domain biru, kodomain kuning, range hijau) **tidak diubah**.

## [0.3.1] - 2026-11-14 — build pengembangan

### Diubah
- Logo aplikasi baru: dua pulau (domain → range) dihubungkan jembatan berbentuk panah; warna soft pink (#FADCE3) dan soft green (#BFE6CB / #5FA77C). Berlaku untuk ikon launcher (semua kerapatan, bulat, adaptive icon), splash screen, dan favicon.

## [0.3.0] - 2026-11-14 — build pengembangan (belum dibagikan ke siswa)

### Ditambahkan
- Modul **M1 Apa itu Relasi?**, **M2 Fungsi atau Bukan?**, **M5 Membaca Grafik**, **M6 Fungsi di Sekitar Kita**: semua 6 modul kini lengkap, 48 butir sesuai kisi-kisi content.md §5
- **Cek Kesiapan (D0)** 6 butir + **Pemanasan Bilangan Negatif (W0)** 6 butir; W0 otomatis disarankan bila benar < 3 dari 4 soal bilangan negatif (`core/adaptive`)
- Tipe soal baru: gambar panah (seret/ketuk), fungsi atau bukan, isian angka; soal grafik titik & garis
- Grafik Kartesius 2D dengan sorotan sumbu (F5): domain biru di sumbu-X, range hijau di sumbu-Y
- Penandaan angka di soal cerita (F7): ketuk angka penting untuk menandainya
- Scene 3D baru di Lab: **Dua Pulau & Jembatan**, **Loket Ekspedisi**, **Grafik Berlapis** (dapat dimiringkan); fondasi bersama `three/common.js`
- Diagram panah mendukung label teks (mis. nama siswa, makanan)
- Uji ujung-ke-ujung semua modul (104 pemeriksaan) dan uji asap scene 3D (5 pemeriksaan)

### Diperbaiki
- Hasil soal bisa hilang karena dua penyimpanan progres berjalan bersamaan (antrean penyimpanan)
- Soal cerita yang memakai rumus (mis. M3 permen) sempat menolak jawaban benar
- Tombol langkah 3D diabaikan bila diketuk cepat saat animasi berjalan → kini dinonaktifkan sementara
- File `build.gradle` sempat rusak oleh BOM dari PowerShell

## [0.2.0] - 2026-11-13 — build pengembangan (belum dibagikan ke siswa)

### Ditambahkan
- Pemutar modul: pengantar → contoh terbimbing → coba sendiri → cek & jelaskan → variasi konteks → ringkasan → skala beban, dengan progres tersimpan (bisa dilanjutkan)
- Modul **M3 Domain, Kodomain, Range** dan **M4 Dari Rumus ke Diagram**: masing-masing 8 butir soal sesuai kisi-kisi content.md §5
- Pemutar soal: pilih anggota range/domain (deteksi miskonsepsi kodomain = range), pilihan ganda, soal cerita dengan mode Ringkas (F7), Substitusi Bertahap tertanam, hint 3 level dari bank soal, "Tampilkan jawaban" hanya setelah hint level 3 dan 4× salah
- Skala beban kognitif Paas 1–9 di akhir modul (event `load_rating`)
- Prompt "Jelaskan ke teman" (F9): isian opsional per soal + pilihan di tahap refleksi
- Uji ujung-ke-ujung Playwright + Edge (27 pemeriksaan), validator konten memeriksa rujukan soal di modul
- Ikon aplikasi (favicon)

### Diperbaiki
- Build Android gagal di folder OneDrive: folder build dipindah ke `%LOCALAPPDATA%`

## [0.1.0] - 2026-11-13 — build pengembangan (belum dibagikan ke siswa)

### Ditambahkan
- Mesin inti JavaScript: parser f(x), substitusi bertahap, analisis relasi, diagnosis miskonsepsi kodomain = range, penerjemah notasi, hint bertingkat (26 tes Vitest)
- Lab: Kanvas Diagram Panah (seret atau ketuk-ketuk), Rumus → Diagram (tabel, pasangan berurutan, diagram tertaut), Substitusi Bertahap dengan cek kewajaran, Mesin Fungsi 3D (three.js, lazy-load, fallback 2D)
- Kamus Notasi, Mode Guru (PIN, buka modul, persetujuan, ekspor CSV), pengaturan huruf/tema/3D/gerak
- Python: validator bank soal (Pydantic), dasbor peneliti (Streamlit), 6 tes pytest
- Proyek Android (Capacitor 8, minSdk 24, targetSdk 36)

### Diubah
- Konteks contoh M6 dan scene 3D: "tarif parkir" diganti "ongkos kirim" agar tidak sama dengan soal pre-test

<!--
Contoh entri rilis:

## [0.1.0] - 2026-12-01 — uji one-to-one
### Ditambahkan
- Kanvas diagram panah (F1), Substitusi Bertahap (F3)
### Diubah
- Warna kodomain diperjelas setelah masukan S-TEST-002
### Diperbaiki
- Hint level 3 sempat menampilkan jawaban akhir
-->
