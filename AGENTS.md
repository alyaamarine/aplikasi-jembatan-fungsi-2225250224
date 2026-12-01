# AGENTS.md — Panduan untuk AI Coding Agent

File ini dibaca oleh AI coding agent (Claude Code, Cursor, Copilot, dll.) yang membantu mengembangkan **Jembatan Fungsi** lewat *vibe coding*. Ikuti aturan ini di setiap perubahan.

## 1. Konteks proyek (baca dulu)

- Aplikasi Android untuk siswa SMP kelas VIII, materi **domain, kodomain, range**.
- Desain berbasis **Cognitive Load Theory**. Target hasil: **Literasi Matematika**.
- Sumber kebenaran: [prd.md](prd.md) (apa & mengapa), [design.md](design.md) (tampilan), [architecture.md](architecture.md) (struktur), [api.md](api.md) (kontrak), [task.md](task.md) (urutan kerja).
- Bila permintaan pengguna bertentangan dengan dokumen-dokumen itu, **tanyakan dulu**. Jangan diam-diam mengubah keputusan desain.

## 2. Stack

Ada dua bahasa (keputusan D13):

- **JavaScript** untuk aplikasi Android: React 19 (JSX) + Vite + Capacitor 8 + three.js + Zustand + Dexie + Vitest. Tipe ditulis dengan **JSDoc**, bukan TypeScript.
- **Python** untuk alat peneliti (tidak masuk APK): Pydantic (validator konten `tools/`), Streamlit + pandas + SciPy (dasbor analisis `analisis/`), pytest.

Jangan menambah dependensi baru tanpa alasan tertulis di pesan commit/PR.

## 3. Perintah

```bash
npm install
npm run dev          # jalankan di browser (http://localhost:5173/#lab/generator)
npm run test         # tes unit JS (wajib lulus sebelum selesai)
npm run apk          # build + cap sync + salin aset ke luar OneDrive + gradlew → %LOCALAPPDATA%\jembatan-fungsi-build\app\outputs\apk\debug\
npm run e2e          # uji ujung-ke-ujung SEMUA modul di Edge (butuh: npx vite preview --port 4173)
node tests/e2e/lab-3d.mjs   # uji asap 4 scene 3D di Lab
npm run validate     # validator konten Python

# Python (sekali: python -m venv .venv && .venv\Scripts\pip install -r requirements.txt)
.venv\Scripts\python tools\validate_content.py      # wajib lulus setelah mengubah content/
.venv\Scripts\python -m pytest analisis              # tes statistik
.venv\Scripts\streamlit run analisis\app.py          # dasbor peneliti
```

## 4. Aturan pedagogis (WAJIB, tidak boleh dilanggar)

1. **Warna himpunan tetap:** domain biru, kodomain kuning, range hijau. Gunakan token CSS di `src/theme/tokens.css`, jangan hex langsung. Jangan memakai ketiga warna itu untuk hal lain.
2. **Warna bukan satu-satunya penanda.** Selalu sertakan label/bentuk.
3. **Tanpa animasi otomatis berulang.** Tanpa kedip, konfeti, partikel, atau suara otomatis. Transisi ≤ 200 ms dan hormati `reduceMotion`.
4. **Jangan pernah menampilkan jawaban akhir** sebelum hint level 3.
5. **Satu langkah per layar** pada substitusi. Tempo dikendalikan siswa (tidak ada autoplay).
6. **Dekatkan informasi terkait.** Label menempel pada objek; jangan pisahkan tabel dari keterangannya.
7. **Bahasa:** Indonesia santai-sopan, sapaan "kamu", kalimat pendek. Istilah formal disandingkan: "daerah hasil (range)". Umpan balik salah tidak menghakimi dan memakai warna oranye, bukan merah.
8. **3D adalah pelengkap:** lazy-load, render-on-demand, wajib ada fallback 2D, statis sampai siswa menekan tombol.

## 5. Aturan kode

- `src/core/**` adalah JavaScript murni: **dilarang** mengimpor React, three.js, Capacitor, atau DOM. Setiap fungsi publik wajib punya tes unit di `tests/unit/`.
- Kebenaran matematika diutamakan. Untuk perubahan di `core/math` atau `core/relation`, tambahkan tes kasus: bilangan negatif, nol, pecahan, domain kosong, relasi bukan fungsi.
- Komponen SVG wajib memiliki `aria-label`. Target sentuh ≥ 48 dp.
- three.js: buang (`dispose()`) geometri, material, tekstur, dan renderer saat unmount. Jangan membuat loop `requestAnimationFrame` yang terus berjalan.
- Konten (soal, glosarium) berada di `content/*.json`, **bukan** di-hardcode dalam komponen. Setiap butir soal wajib punya label `literacy.process` dan `literacy.context`.
- Setelah mengubah `content/`, jalankan `tools/validate_content.py`. Validator menolak konteks, rumus, notasi domain, dan himpunan range yang sama dengan instrumen tes. Bila instrumen berubah, perbarui daftar `TEST_*` di validator.

## 6. Privasi & etika riset

- **Jangan pernah** menulis nama siswa asli di kode, konten, tes, komentar, atau data contoh. Pakai kode (S01, `S-8G-014`).
- Jangan menambah SDK analitik, iklan, atau layanan jaringan pihak ketiga. Pengecualian tunggal: Tutor AI lewat `/api/tutor` (D15, privacy.md §9), tanpa data identitas siswa.
- Telemetri hanya ke penyimpanan lokal (Dexie) dan ekspor CSV, kecuali fitur sinkronisasi sudah disetujui di prd.md.

## 7. Definition of Done

- [ ] Fitur sesuai kriteria penerimaan di prd.md §7
- [ ] `npm run test` lulus (dan pytest + validator bila menyentuh Python/konten)
- [ ] Dicek di viewport ponsel 360×640 dan mode gelap
- [ ] Tidak melanggar aturan §4
- [ ] Centang tugas terkait di task.md
- [ ] Bila ada keputusan baru, perbarui dokumen terkait (prd/design/architecture/api)

## 8. Saat ragu

Tanyakan kepada pengembang (mahasiswa peneliti), terutama untuk: kebenaran konsep matematika, perubahan alur belajar, penambahan elemen visual, dan apa pun yang menyangkut data siswa.
