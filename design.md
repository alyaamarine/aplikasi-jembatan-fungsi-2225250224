# Design — Jembatan Fungsi

> Sistem desain dan pola interaksi berbasis Cognitive Load Theory · Versi 0.1

## 1. Prinsip desain (diturunkan dari wawancara)

| # | Prinsip | Bukti | Penerapan |
|---|---|---|---|
| P1 | **Warna = makna, bukan hiasan** | EL03 | Hanya 3 warna semantik untuk himpunan; selebihnya netral |
| P2 | **Diagram panah adalah jangkar** | K03, GL01 | Setiap representasi baru tetap menampilkan mini-diagram panah yang tertaut |
| P3 | **Satu hal per layar** | IL02, EL04 | Substitusi satu anggota per langkah; tidak ada dinding teks |
| P4 | **Tempo milik siswa** | EL04, DS02 | Tidak ada autoplay; tombol "Lanjut" eksplisit; bisa mundur |
| P5 | **Dekatkan yang berhubungan** | EL02 (split attention) | Label menempel di objek; tabel dan keterangan dalam satu blok |
| P6 | **Tenang** | EL03, DS03 | Tanpa kelap-kelip, konfeti, atau suara otomatis. Transisi ≤ 200 ms |
| P7 | **Bahasa santai, istilah tetap diajarkan** | EL01, EL02, DS03 | "Daerah hasil (range) = angka yang **kena panah**" |
| P8 | **Bantu, jangan beri jawaban** | GL03 | Hint bertingkat; jawaban akhir hanya di level terakhir |

## 2. Token warna

### 2.1 Warna semantik himpunan (wajib konsisten di seluruh aplikasi)

| Token | Peran | Light | Dark | Bentuk penanda tambahan* |
|---|---|---|---|---|
| `--set-domain` | Domain / daerah asal | `#2563EB` (biru) | `#60A5FA` | Lingkaran **padat** ● |
| `--set-domain-bg` | Latar oval domain | `#DBEAFE` | `#1E3A5F` | — |
| `--set-codomain` | Kodomain / daerah kawan | `#B45309` teks · `#FACC15` isi (kuning) | `#FDE047` | Lingkaran **berongga** ○ |
| `--set-codomain-bg` | Latar oval kodomain | `#FEF9C3` | `#3F3A12` | — |
| `--set-range` | Range / daerah hasil | `#16A34A` (hijau) | `#4ADE80` | Lingkaran **dengan cincin tebal** ◉ |
| `--set-range-bg` | Sorotan anggota range | `#DCFCE7` | `#14532D` | — |
| `--arrow` | Garis panah | `#334155` | `#CBD5E1` | — |

\* Warna **tidak boleh** menjadi satu-satunya pembeda (buta warna merah-hijau ±8% siswa laki-laki). Selalu sertakan bentuk dan label teks.

> Catatan: kuning murni tidak kontras di latar putih. Gunakan kuning untuk **isi/latar**, dan amber gelap `#B45309` untuk **teks/garis**.

### 2.2 Warna tema: soft pink + soft green (keputusan D14)

Warna tema hanya untuk "bingkai" aplikasi. **Tidak boleh** menggantikan warna himpunan pada §2.1.

| Token | Light | Dark | Pakai untuk |
|---|---|---|---|
| `--bg` | `#FFF9FB` | `#1C181D` | Latar halaman (putih kemerahmudaan) |
| `--surface` | `#FFF1F5` | `#2A2229` | Kartu (soft pink) |
| `--chrome` | `#EDF7F0` | `#1D2A22` | Kepala aplikasi & bilah tab (soft green) |
| `--text` | `#2B2330` | `#F7EDF1` | Teks utama (kontras 13,8:1 di kartu) |
| `--text-muted` | `#6B5A66` | `#C9B5BF` | Keterangan (kontras 5,8:1) |
| `--border` | `#F1D2DC` | `#463840` | Garis |
| `--accent` | `#E58FA9` | `#F2A7BC` | Tombol utama, pilihan aktif, bilah kemajuan (teks gelap di atasnya, kontras 6,4:1) |
| `--accent-strong` | `#B24C6E` | `#F2A7BC` | Label tab aktif di atas bilah hijau (kontras 4,6:1) |
| `--accent-2` | `#8CCFA5` | `#7CC79A` | Aksen hijau cadangan |
| `--feedback-ok` | `#16A34A` | `#4ADE80` | Benar (ikon ✓ + teks) |
| `--feedback-retry` | `#C2410C` | `#FB923C` | Coba lagi (oranye, **bukan merah**) |

Logo & ikon: dua pulau hijau dihubungkan jembatan-panah, latar soft pink `#FADCE3` (lihat CHANGELOG 0.3.1).

## 3. Tipografi

| Peran | Font | Ukuran (sp) | Catatan |
|---|---|---|---|
| Judul layar | Inter / Plus Jakarta Sans, 700 | 22 | — |
| Teks isi | idem, 400 | 16–17 | Maks. ±60 karakter per baris |
| Matematika | **JetBrains Mono** atau KaTeX | 18 | Angka rata (tabular) agar kolom tabel lurus |
| Label kecil | idem, 500 | 13 | Minimal 13 sp |

Semua ukuran mengikuti setelan ukuran huruf sistem Android.

## 4. Gerak (motion)

| Boleh | Tidak boleh |
|---|---|
| Panah "tumbuh" sekali saat dibuat (150–200 ms) | Kedip, denyut berulang, efek partikel |
| Sorotan anggota yang dipilih (fade 120 ms) | Animasi yang berjalan sendiri tanpa aksi siswa |
| Scene 3D bergerak **hanya** saat siswa menekan "Jalankan"/"Langkah" | Rotasi kamera otomatis terus-menerus |
| Getar ringan (haptic) saat panah tersambung, bisa dimatikan | Suara otomatis |

Saat `prefers-reduced-motion` aktif atau sakelar "Kurangi gerak" menyala, semua transisi menjadi instan.

## 5. Komponen inti

### 5.1 ArrowDiagram (F1, F2)

```
   Domain (A)              Kodomain (B)
  ╭─────────╮             ╭─────────╮
  │   ● 1 ──┼────────────▶│  ◉ 3    │
  │   ● 2 ──┼────────────▶│  ◉ 5    │
  │   ● 3 ──┼────────────▶│  ◉ 7    │
  │         │             │  ○ 9    │   ← kuning, tidak kena panah
  ╰─────────╯             ╰─────────╯
  ────────────────────────────────────
  Domain   : {1, 2, 3}
  Kodomain : {3, 5, 7, 9}
  Range    : {3, 5, 7}   ✓ Range ada di dalam kodomain
  Fungsi?  : Ya — setiap anggota A punya tepat 1 pasangan
```

- **Interaksi:** sentuh dan tahan anggota domain, tarik ke anggota kodomain, lalu lepas untuk membuat panah. Ketuk panah untuk menghapus.
- Target sentuh tiap anggota ≥ 48 dp. Oval berskala sesuai jumlah anggota (maks. 8 per himpunan di MVP).
- Ringkasan di bawah diperbarui langsung (DS01).
- Anggota kodomain yang menjadi range berubah dari ○ kuning ke ◉ hijau saat terkena panah. Inilah pembeda kunci untuk miskonsepsi IL01.

### 5.2 SubstitutionStepper (F3)

```
┌──────────────────────────────────────┐
│ f(x) = −3x + 2          Langkah 2/5  │
│ ──────────────────────────────────── │
│ Sekarang masukkan  x = −2            │
│                                      │
│   −3 × (−2) = [  ]                   │
│                                      │
│  💡 Butuh bantuan?        [ Cek ]    │
│ ──────────────────────────────────── │
│ Mini diagram:  −1 ●──▶ ◉ 5   (sudah) │
│                −2 ● ···▶ ?           │
└──────────────────────────────────────┘
```

- Langkah dipecah: **(1) kali (perhatikan tanda) → (2) tambah/kurang → (3) tulis pasangan (x, y)**.
- Umpan balik menyebut jenis kesalahan: "Hampir! Negatif × negatif hasilnya positif."
- Mini diagram panah terisi seiring progres (P2).

### 5.3 NotationChip (F4)

Setiap simbol di soal bergaris bawah titik-titik. Ketuk simbol, lalu muncul kartu di **dekat simbol** (bukan modal layar penuh):

```
{ x | x < 5, x ∈ R }
       ┌───────────────────────────────────────────┐
       │ 💬 Bahasa santai:                          │
       │ "Kumpulan semua angka x, dengan syarat     │
       │  x lebih kecil dari 5, dan x boleh angka   │
       │  apa saja (termasuk pecahan/desimal)."     │
       │ ───────────────────────────────────────── │
       │  {  }  = kumpulan / himpunan               │
       │   |    = "dengan syarat"                   │
       │   ∈    = "anggota dari"                    │
       │   R    = bilangan real                     │
       └───────────────────────────────────────────┘
```

### 5.4 CartesianPlot + Highlighter (F5)

- Titik diskrit: proyeksi putus-putus ke sumbu-X (biru) dan sumbu-Y (hijau).
- Garis kontinu (P1): pita biru di sumbu-X dari x_min ke x_max dan pita hijau di sumbu-Y. Ujung garis bisa digeser dan pita mengikuti.
- Label interval dalam dua bahasa: `−2 ≤ x ≤ 3` ↔ "x dari −2 sampai 3".

### 5.5 HintPanel (F10)

| Level | Isi | Contoh |
|---|---|---|
| 1 Pemantik | Pertanyaan pengarah | "Angka mana di kanan yang **kena panah**?" |
| 2 Contoh sejenis | Worked example dengan angka berbeda | f(x) = 2x + 1, x = 2 → 2·2 + 1 = 5 |
| 3 Langkah terbuka | Langkah soal ini, kecuali hasil akhir | "−3 × (−2) = 6, lalu 6 + 2 = ?" |

Panel muncul dari bawah (*bottom sheet*) setinggi maks. 40% layar. Soal tetap terlihat (P5).

### 5.6 StoryProblem (F7)

- Mode **Ringkas** (default setelah dibaca sekali): kalimat inti dengan angka penting ditebalkan.
- Siswa dapat menandai teks, lalu menyeret penanda ke slot `Domain` / `Aturan` / `Ditanya`.

## 6. Layar & navigasi

```
Beranda
 ├─ Lanjutkan belajar (kartu modul aktif)
 ├─ Peta Modul
 │   1. Apa itu Relasi?
 │   2. Fungsi atau Bukan?
 │   3. Domain, Kodomain, Range
 │   4. Dari Rumus ke Diagram
 │   5. Membaca Grafik
 │   6. Fungsi di Sekitar Kita (literasi)
 ├─ Lab Bebas (Kanvas Panah + Generator + Mesin Fungsi 3D)
 ├─ Kamus Notasi
 └─ Pengaturan (ukuran huruf, kurangi gerak, 3D on/off, tema, ekspor data)
```

- Navigasi bawah 5 tab: **Belajar · Tutor · Lab · Kamus · Saya**. Tab Tutor: kartu "Tanya Kak Jembatan" (tanya-jawab bebas) di atas, lalu latihan soal bersama tutor (gelembung tutor kiri, siswa kanan; penanda langkah, chip fungsi kognitif 🧠 dan alat 🛠️). Di setiap soal modul ada tombol "🤖 Tanya" yang membuka lembar bawah (bottom sheet) tanya-jawab tanpa menutup soal.
- Tombol kembali Android selalu mundur satu langkah, tidak keluar modul tanpa konfirmasi.
- Orientasi: potret untuk modul; lanskap diizinkan hanya di Lab dan layar grafik (D7).
- Mode Kelas (D5): ikon gembok pada modul yang belum dibuka guru. Membuka modul memakai PIN guru 4–6 digit di Pengaturan → "Mode Guru".

## 7. Ilustrasi 3D (three.js) — aturan visual

Tujuan 3D: **membangun makna** (germane), bukan dekorasi.

| Scene | Makna yang diajarkan | Interaksi |
|---|---|---|
| **Mesin Fungsi** | Input (bola biru) masuk corong, mesin menampilkan aturan "×2 lalu +1", output (bola hijau) keluar. Bola kuning di rak kodomain yang tidak pernah keluar dari mesin tetap kuning | Siswa menekan "Masukkan" per bola; bisa ganti aturan |
| **Dua Pulau (Relasi)** | Pulau domain dan pulau kodomain, jembatan = panah. Pulau tanpa jembatan bukan range | Putar kamera dengan jari (orbit terbatas), ketuk jembatan |
| **Adegan konteks** | Mis. loket ekspedisi: berat paket (domain) menentukan ongkos kirim (range) | Statis, ketuk objek untuk label |
| **Grafik Kartesius berlapis** (hanya Lab) | Bidang grafik dapat dimiringkan untuk menampilkan "bayangan" titik yang jatuh ke sumbu-X (biru, domain) dan sumbu-Y (hijau, range) | Geser penggeser kemiringan 0°–35°; tombol "Ratakan" kembali ke 2D. Default datar (2D) |

Gaya: *low-poly*, flat shading, warna mengikuti token §2.1, latar netral polos, tanpa tekstur ramai. Kamera statis secara default. Satu scene aktif dalam satu waktu. Selalu ada tombol **"Tampilan 2D"**.

## 8. Bahasa & nada

- Sapaan "kamu", kalimat ≤ 15 kata bila memungkinkan.
- Istilah formal dikenalkan berpasangan: **daerah hasil (range)**, **daerah asal (domain)**, **daerah kawan (kodomain)**.
- Umpan balik salah: tidak menyalahkan ("Hampir!", "Cek lagi tandanya, ya"). Umpan balik benar: singkat, sebut alasannya ("Benar, karena 7 kena panah dari 3").

## 9. Aksesibilitas

- Kontras teks ≥ 4.5:1; elemen grafis ≥ 3:1.
- Semua elemen SVG memiliki `aria-label` (mis. "Panah dari 2 ke 5").
- Alternatif drag: **ketuk-ketuk** (ketuk anggota domain lalu ketuk anggota kodomain) untuk siswa yang kesulitan menyeret.
- Mendukung pembesaran huruf sistem hingga 200% tanpa terpotong.
