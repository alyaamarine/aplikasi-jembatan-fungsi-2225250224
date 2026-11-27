# Privacy — Kebijakan Data Jembatan Fungsi

> Dokumen ini dipakai untuk izin penelitian ke sekolah dan sebagai aturan bagi pengembang.

## 1. Prinsip

1. **Seminimal mungkin:** hanya data yang dibutuhkan untuk belajar dan penelitian.
2. **Tanpa identitas langsung:** tidak ada nama, NISN, nomor HP, foto, lokasi, atau akun.
3. **Tetap di HP:** data belajar dan telemetri tidak dikirim ke internet. Satu-satunya pengecualian adalah **Tutor AI** (§9): teks percakapan dikirim tanpa identitas, dan semua fitur lain tetap berjalan tanpa internet.
4. **Dengan persetujuan:** data penelitian hanya dikumpulkan dari siswa yang orang tuanya menyetujui.

## 2. Data yang disimpan (di HP siswa)

| Data | Contoh | Tujuan |
|---|---|---|
| Kode siswa | `S-8G-014` | Mencocokkan data aplikasi dengan pre/post-test tanpa nama |
| Kode kelas | `8G` | Pengelompokan |
| Jawaban & kesalahan per soal | benar/salah, jenis kesalahan (mis. tanda negatif) | Umpan balik & analisis miskonsepsi |
| Pemakaian bantuan | level hint, buka Kamus Notasi | Menilai kemandirian |
| Waktu pengerjaan | detik per soal | Menilai tempo belajar |
| Skala beban kognitif | angka 1–9 per modul | Evaluasi beban belajar |
| Pengaturan | ukuran huruf, 3D on/off | Kenyamanan |

**Tidak disimpan:** nama, kontak, foto, suara, lokasi, daftar aplikasi lain, ID perangkat.

## 3. Daftar kode siswa

- Peneliti/guru membuat **tabel pasangan nama ↔ kode** di kertas atau file terpisah yang dikunci. Tabel ini **tidak pernah** dimasukkan ke aplikasi, repositori kode, atau prompt AI.
- Tabel pasangan dimusnahkan setelah data pre/post-test dan data aplikasi selesai dicocokkan 🔍 (atau sesuai ketentuan kampus).

## 4. Ekspor & penyimpanan data penelitian

- Ekspor CSV dilakukan oleh peneliti/guru dari menu Mode Guru.
- File CSV dipindahkan ke laptop peneliti, lalu disimpan di folder terenkripsi atau berpassword. Jangan dibagikan di grup WhatsApp.
- Data disimpan selama penelitian dan paling lama ±1 tahun setelah laporan selesai 🔍, kemudian dihapus.
- Laporan hanya menampilkan data agregat atau kode siswa.

## 5. Hak siswa & orang tua

- Boleh menolak atau berhenti kapan pun tanpa memengaruhi nilai.
- Boleh meminta data anaknya dihapus. Caranya: Pengaturan → Mode Guru → "Hapus data siswa ini", atau uninstall aplikasi sebelum data diekspor.
- Siswa yang tidak ikut penelitian tetap boleh memakai aplikasi. Pada profilnya `consent = false` dan datanya tidak diekspor.

## 6. Izin aplikasi Android (manifest)

| Izin | Dipakai? | Alasan |
|---|---|---|
| INTERNET | **Ya, hanya untuk Tutor AI** (D15). Fitur lain tetap luring | Tutor AI |
| Penyimpanan | Hanya saat ekspor CSV (lewat Share sheet, tanpa izin luas) | Ekspor data |
| Kamera, mikrofon, lokasi, kontak | **Tidak** | — |

## 7. Contoh surat persetujuan orang tua/wali

> **SURAT PERSETUJUAN ORANG TUA/WALI**
>
> Saya yang bertanda tangan di bawah ini, orang tua/wali dari siswa kelas VIII ___ SMP ___________, menyatakan **bersedia / tidak bersedia** (coret salah satu) anak saya berpartisipasi dalam penelitian pengembangan aplikasi pembelajaran matematika "Jembatan Fungsi" yang dilaksanakan oleh mahasiswa Pendidikan Matematika ____________ (Universitas ____________).
>
> Saya telah memperoleh penjelasan bahwa:
> 1. Anak saya akan menggunakan aplikasi di kelas selama 3 pertemuan, serta mengerjakan tes awal dan tes akhir.
> 2. Aplikasi tidak menyimpan nama, foto, maupun lokasi. Data dicatat menggunakan kode, bukan nama.
> 3. Data hanya digunakan untuk keperluan penelitian dan tidak memengaruhi nilai rapor.
> 4. Anak saya boleh berhenti berpartisipasi kapan saja tanpa konsekuensi.
>
> ____________, ____ __________ 20__
>
> Orang tua/wali,
>
> (________________________)

Siswa juga diminta memberi persetujuan lisan atau tertulis setelah tujuan penelitian dijelaskan dengan bahasa sederhana.

## 8. Aturan untuk pengembang

- Data contoh, tes, dan screenshot hanya memakai kode fiktif (mis. `S-TEST-001`).
- Dilarang menambahkan SDK analitik, iklan, crash reporter online, atau font/aset yang dimuat dari internet saat runtime.
- Pengecualian tunggal: panggilan Tutor AI ke `/api/tutor` (§9). Jangan menambahkan data siswa ke permintaan itu.
- Setiap perubahan pada data yang disimpan wajib memperbarui §2 dokumen ini.

## 9. Tutor AI (D15, sejak v0.4.0)

- **Yang dikirim:** nomor soal (atau teks soal yang ditempel siswa), teks percakapan dengan tutor (maksimal 24 pesan terakhir), langkah, tingkat bantuan, dan sinyal "paham/bingung/terlalu banyak". **Tidak dikirim:** kode siswa, kode kelas, PIN, jawaban modul, atau telemetri.
- **Jalur:** aplikasi → fungsi server Netlify milik peneliti (`/api/tutor`) → Google Gemini API. Kunci API hanya tersimpan di variabel lingkungan Netlify (`GEMINI_API_KEY`), tidak pernah ada di APK, web, atau GitHub. Server tidak menyimpan percakapan.
- **Catatan tingkat gratis:** Google dapat memakai data dari API tingkat gratis untuk peningkatan layanannya. Karena itu siswa diingatkan (layar pembuka Tutor) agar **tidak menulis nama, nomor HP, atau data pribadi**.
- **Di HP:** hanya event `tutor_turn` (nomor soal, langkah, status, tingkat bantuan, mode luring/AI). Teks percakapan tidak disimpan.
- **Tanpa internet:** Tutor berjalan dalam mode terpandu lokal (rencana RMT yang sama, tanpa AI).
- Surat persetujuan orang tua perlu menyebut fitur ini sebelum dipakai dalam penelitian.
