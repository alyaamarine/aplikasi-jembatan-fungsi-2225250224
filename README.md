# Jembatan Fungsi

Aplikasi Android untuk membantu siswa SMP kelas VIII memahami **domain, kodomain, dan range** pada Bab Relasi dan Fungsi. Aplikasi dirancang dengan prinsip **Cognitive Load Theory** dan bertujuan meningkatkan **Literasi Matematika**.

## 🌐 Coba Langsung di Browser

**[https://jembatan-fungsi.netlify.app](https://jembatan-fungsi.netlify.app)**

Bisa dibuka di Chrome/browser apa pun (HP maupun laptop), tanpa memasang apa pun. Di halaman itu juga ada tombol **Unduh APK**.

## 🤖 Tutor AI "Kak Jembatan"

Chatbot interaktif di tab **Tutor** dan tombol **🤖 Tanya** di setiap soal:

- **Tanya Kak Jembatan**: siswa bertanya bebas saat tidak mengerti. Tutor **hanya membantu materi Relasi & Fungsi aplikasi** (pertanyaan lain ditolak dengan sopan) dan tidak memberi jawaban akhir soal.
- **Latihan soal bersama tutor**: 4 soal Mathematical Literacy (satu per indikator) dibimbing **langkah demi langkah** mengikuti *Rigorous Mathematical Thinking* (Kinard & Kozulin, 2008) dan *Cognitive Load Theory*: pertanyaan pemandu, nama fungsi kognitif, bukti logis, bantuan 3 tingkat.

AI-nya **gratis**: fungsi server Netlify (`netlify/functions/tutor.mjs`) mencoba Google Gemini → Groq → Pollinations.ai (tanpa kunci). Kunci API tidak pernah ada di APK. Tanpa internet, tutor tetap memberi jawaban dasar dan mode terpandu.

## ⬇️ Unduh Aplikasi

**[Unduh APK Jembatan Fungsi (versi terbaru)](https://github.com/alyaamarine/aplikasi-jembatan-fungsi-2225250224/releases/latest/download/JembatanFungsi.apk)** · ±3,5 MB · Android 7 ke atas

Cara memasang: buka berkas APK di HP → izinkan *"Instal dari sumber ini"* bila diminta → **Instal**. Panduan bergambar: [Panduan Instalasi (PDF)](https://github.com/alyaamarine/aplikasi-jembatan-fungsi-2225250224/releases/latest/download/Panduan.Instalasi.pdf). Semua versi ada di halaman [Releases](https://github.com/alyaamarine/aplikasi-jembatan-fungsi-2225250224/releases).

| Identitas | |
|---|---|
| Penyusun | Alya Mutiara Marine (NIM 2225250224) |
| Mata kuliah | Algoritma dan Pemrograman |
| Bahasa | JavaScript (aplikasi) & Python (alat peneliti) |

> Status: **tahap Develop (ADDIE), versi 0.5.1 — konten lengkap**. Keenam modul M1–M6 (48 butir), Cek Kesiapan + Pemanasan Bilangan Negatif, Tutor AI berbasis RMT (tanya-jawab bebas + 4 soal literasi), Lab dengan 4 scene 3D, Kamus Notasi, Mode Guru, dan ekspor CSV sudah berjalan. Konten **belum divalidasi ahli** dan **belum diuji di HP siswa**.

## Kenapa aplikasi ini?

Wawancara dengan siswa yang sudah mempelajari materi ini menemukan bahwa siswa paham saat melihat **diagram panah**. Mereka menjadi bingung saat soal berubah menjadi **rumus f(x), notasi kurung kurawal, atau grafik**. Mereka sering menyangka semua anggota kodomain adalah range, dan sering salah hitung saat ada bilangan negatif.

## Fitur utama (MVP)

| Fitur | Membantu apa |
|---|---|
| Kanvas Diagram Panah (seret dengan jari) | Membangun pemahaman lewat membuat panah sendiri |
| Generator Diagram dari f(x) | Menjembatani rumus ↔ diagram ↔ tabel ↔ pasangan berurutan |
| Substitusi Bertahap | Menghitung satu langkah demi satu langkah, umpan balik soal tanda negatif |
| Penerjemah Notasi "Bahasa Santai" | Mengubah {x \| x < 5, x ∈ R} menjadi kalimat sehari-hari |
| Warna fungsional | Domain biru · Kodomain kuning · Range hijau |
| Hint bertingkat | Dituntun, tidak langsung diberi jawaban |
| Ilustrasi 3D (three.js) | Mesin Fungsi dan adegan konteks, dikendalikan siswa |

Daftar lengkap: [prd.md §7](prd.md).

## Dokumen

| File | Isi |
|---|---|
| [prd.md](prd.md) | Kebutuhan produk, bukti wawancara, fitur, metrik |
| [design.md](design.md) | Sistem desain, warna, komponen, aturan 3D |
| [architecture.md](architecture.md) | Stack, lapisan, struktur folder, alur data |
| [api.md](api.md) | Kontrak modul, skema data, rancangan REST |
| [task.md](task.md) | Daftar pekerjaan per tahap ADDIE |
| [AGENTS.md](AGENTS.md) · [CLAUDE.md](CLAUDE.md) | Aturan untuk AI coding agent (vibe coding) |
| [content.md](content.md) | Spesifikasi materi: TP, modul M1–M6, kisi-kisi bank soal, hint, kamus notasi |
| [evaluation.md](evaluation.md) | Rencana evaluasi: validitas, kepraktisan, efektivitas (N-gain), beban kognitif |
| [privacy.md](privacy.md) | Kebijakan data & contoh surat persetujuan orang tua |
| [panduan-guru.md](panduan-guru.md) | Panduan pemakaian di kelas (PIN, 3 pertemuan, ekspor data) |
| [CHANGELOG.md](CHANGELOG.md) | Catatan perubahan tiap versi APK |
| [instrumen/](instrumen/) | Tes literasi (pre & post), lembar validasi ahli materi & media, angket kepraktisan siswa & guru (.docx) |
| [dokumen/](dokumen/) | Panduan guru, panduan instalasi, persetujuan orang tua, draf surat izin penelitian (.docx/.pdf) |

## Stack

| Bagian | Bahasa & framework |
|---|---|
| Aplikasi Android | **JavaScript**: React 19 + Vite, dibungkus **Capacitor 8** menjadi APK · **three.js** untuk 3D · SVG untuk diagram 2D · Zustand · Dexie (IndexedDB) · offline penuh |
| Alat peneliti | **Python**: Pydantic (validator bank soal), Streamlit + pandas + SciPy (dasbor N-gain, Aiken's V, kepraktisan, log) |

## Struktur

```
src/core/       mesin matematika murni (parser f(x), substitusi bertahap, relasi, notasi, hint)
src/components/ ArrowDiagram, SubstitutionStepper, NotationText, RelationSummary
src/screens/    Belajar, Lab (Kanvas · Rumus→Diagram · Mesin 3D), Kamus, Saya (Mode Guru)
src/three/      scene three.js "Mesin Fungsi"
content/        modul, bank soal, kamus notasi (JSON)
tools/          validate_content.py (Python)
analisis/       app.py + stats.py (Python, Streamlit)
tests/unit/     tes Vitest
android/        proyek Android (dibuat Capacitor)
```

## Menjalankan

Prasyarat (sudah terpasang di laptop pengembang): Node.js, Python 3, Android Studio + Android SDK 36.

```bash
npm install
npm run dev            # buka http://localhost:5173  (mode HP: F12 → ikon ponsel)
npm run test           # tes mesin matematika, Tutor AI, dan konten

# APK (satu perintah; aset disalin ke luar OneDrive agar build tidak gagal)
npm run apk
# hasil: %LOCALAPPDATA%\jembatan-fungsi-build\app\outputs\apk\debug\app-debug.apk
# (salinan siap pakai ada di folder rilis/)
```

```bash
# Alat Python
python -m venv .venv
.venv\Scripts\pip install -r requirements.txt
.venv\Scripts\python tools\validate_content.py
.venv\Scripts\python -m pytest analisis
.venv\Scripts\streamlit run analisis\app.py
```

## Privasi

Aplikasi tidak menyimpan nama siswa, hanya kode. Tidak ada iklan dan tidak ada analitik pihak ketiga. Data riset diekspor manual sebagai CSV.

## Kredit

Dikembangkan oleh mahasiswa Pendidikan Matematika sebagai proyek mata kuliah Algoritma dan Pemrograman, dengan model pengembangan ADDIE.
