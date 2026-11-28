# CLAUDE.md

Baca dan patuhi **[AGENTS.md](AGENTS.md)** sebelum mengubah apa pun. Itu sumber aturan utama proyek ini (aturan pedagogis, aturan kode, privasi, Definition of Done).

## Rujukan cepat

- Apa & mengapa: [prd.md](prd.md) (lihat §12.1 log keputusan D1–D12)
- Isi materi (jangan mengarang materi sendiri): [content.md](content.md)
- Tampilan: [design.md](design.md) · Struktur: [architecture.md](architecture.md) · Kontrak: [api.md](api.md)
- Urutan kerja: [task.md](task.md) · Catat perubahan rilis di [CHANGELOG.md](CHANGELOG.md)
- Instrumen tes ada di `instrumen/`. Butir tes **tidak boleh** dipakai sebagai soal latihan di aplikasi.

## Lingkungan pengembang

- Windows 11, shell PowerShell / Git Bash
- Node.js + npm, Python 3.14 (`.venv` di root proyek), Android Studio, Android SDK 36 di `%LOCALAPPDATA%\Android\Sdk`
- Build Android memakai **JDK 21** (`C:\Program Files\Eclipse Adoptium\jdk-21…`, dikunci di `android/gradle.properties`). JBR bawaan Android Studio adalah Java 25 dan **tidak** didukung Gradle 8.14.
- Path proyek mengandung spasi ("Folder Baru"): jalankan `gradlew.bat` dengan path lengkap atau `Start-Process -WorkingDirectory`.
- Pengembang adalah mahasiswa Pendidikan Matematika. Jelaskan langkah teknis dengan bahasa sederhana dan berbahasa Indonesia.
- Folder `build` Android dipindah ke `%LOCALAPPDATA%\jembatan-fungsi-build` (lihat akhir `android/build.gradle`) karena OneDrive mengunci file build. Pakai `--no-daemon` saat build dari skrip.
- **Jangan** menulis file dengan `Set-Content -Encoding utf8` di PowerShell 5.1: itu menambah BOM yang merusak `build.gradle`/JSON. Pakai Edit/Write atau Python.
- Uji ujung-ke-ujung: `npx vite preview --port 4173` lalu `npm run e2e` (Playwright-core + Microsoft Edge, tanpa unduh browser).
- **Build APK: `npm run apk`** (vite build → cap sync → salin aset ke luar OneDrive → gradlew). OneDrive mengubah file di `android/app/src/main/assets` menjadi ReparsePoint sehingga Gradle gagal ("Cannot snapshot … not a regular file"); karena itu `android/app/build.gradle` membaca aset dari `%LOCALAPPDATA%\jembatan-fungsi-build\assets` yang diisi `scripts/stage-android-assets.mjs`. Jangan menjalankan gradlew tanpa langkah salin itu.
- `cmd` di laptop ini tidak mencari program di folder aktif: tulis `.\gradlew.bat`, bukan `gradlew.bat`.
- Logo/ikon dibuat dari SVG (warna soft pink #FADCE3 + soft green). Ikon launcher ada di `android/app/src/main/res/mipmap-*`, splash di `drawable*/splash.png`, favicon di `public/favicon.svg`.
- **Versi web utama: Netlify → https://jembatan-fungsi.netlify.app** (terhubung ke repo GitHub, otomatis dibangun ulang setiap push ke `main`; pengaturan di `netlify.toml`; visibilitas project harus *Public*). Cadangan: GitHub Pages lewat `npm run web:deploy` → https://alyaamarine.github.io/aplikasi-jembatan-fungsi-2225250224/
- **Tutor AI**: `netlify/functions/tutor.mjs` (penyedia gratis: Gemini → Groq → Pollinations tanpa kunci) + `src/tutor/` (rencana RMT, prompt, batas materi `materi.js`, penjaga jawaban `items.js`, mode luring) + `src/components/AskTutor.jsx` (tanya-jawab). Kunci hanya di Netlify env (`GEMINI_API_KEY`, `GROQ_API_KEY`, opsional `POLLINATIONS_TOKEN`); jangan pernah menaruh kunci di kode/APK. Uji: `node tests/e2e/tutor.mjs` (server AI ditiru). Pollinations tanpa kunci dibatasi ±1 jawaban/45 detik per IP.
